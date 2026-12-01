import fs from "fs";
import path from "path";
import { del, list, put } from "@vercel/blob";
import type {
  Game,
  GameCategory,
  Product,
  ProductCategory,
  SiteSettings,
} from "@/types";

export interface CatalogOverrides {
  version: 1;
  updatedAt: string;
  updatedProducts: Record<string, Partial<Product>>;
  addedProducts: Product[];
  deletedProductIds: string[];
  updatedGames: Record<string, Partial<Game>>;
  addedGames: Game[];
  deletedGameIds: string[];
  addedProductCategories: ProductCategory[];
  addedGameCategories: GameCategory[];
  updatedSettings?: Partial<SiteSettings>;
}

const BLOB_PREFIX = "3knapgame/overrides-v2/";
const LEGACY_BLOB_PATH = "3knapgame/catalog-overrides.json";
const DATA_DIR = path.join(process.cwd(), ".data");
const LOCAL_OVERRIDES_FILE = path.join(DATA_DIR, "3k-catalog-overrides.json");
const IS_READONLY_ENV =
  process.env.VERCEL === "1" ||
  process.env.GITHUB_PAGES === "true" ||
  process.env.NETLIFY === "true";

// Immutable-URL cache: keyed strictly by exact immutable Blob URL so zero stale reads can occur
let cachedBlobUrl: string | null = null;
let cachedOverrides: CatalogOverrides | null = null;

export function createEmptyOverrides(): CatalogOverrides {
  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    updatedProducts: {},
    addedProducts: [],
    deletedProductIds: [],
    updatedGames: {},
    addedGames: [],
    deletedGameIds: [],
    addedProductCategories: [],
    addedGameCategories: [],
  };
}

function normalizeOverrides(raw: unknown): CatalogOverrides {
  const empty = createEmptyOverrides();
  if (!raw || typeof raw !== "object") return empty;
  const obj = raw as Partial<CatalogOverrides>;
  return {
    version: 1,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : empty.updatedAt,
    updatedProducts:
      obj.updatedProducts && typeof obj.updatedProducts === "object"
        ? obj.updatedProducts
        : {},
    addedProducts: Array.isArray(obj.addedProducts) ? obj.addedProducts : [],
    deletedProductIds: Array.isArray(obj.deletedProductIds)
      ? obj.deletedProductIds
      : [],
    updatedGames:
      obj.updatedGames && typeof obj.updatedGames === "object"
        ? obj.updatedGames
        : {},
    addedGames: Array.isArray(obj.addedGames) ? obj.addedGames : [],
    deletedGameIds: Array.isArray(obj.deletedGameIds) ? obj.deletedGameIds : [],
    addedProductCategories: Array.isArray(obj.addedProductCategories)
      ? obj.addedProductCategories
      : [],
    addedGameCategories: Array.isArray(obj.addedGameCategories)
      ? obj.addedGameCategories
      : [],
    updatedSettings:
      obj.updatedSettings && typeof obj.updatedSettings === "object"
        ? obj.updatedSettings
        : undefined,
  };
}

function cloneOverrides(ov: CatalogOverrides): CatalogOverrides {
  return JSON.parse(JSON.stringify(ov)) as CatalogOverrides;
}

export function hasBlobStorage(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isPersistentStorageReady(): boolean {
  return hasBlobStorage() || !IS_READONLY_ENV;
}

export function invalidateCatalogOverridesCache(): void {
  cachedBlobUrl = null;
  cachedOverrides = null;
}

function ensureLocalDataDir(): boolean {
  if (IS_READONLY_ENV) return false;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    return true;
  } catch {
    return false;
  }
}

export function loadLocalOverridesSync(): CatalogOverrides {
  if (
    !IS_READONLY_ENV &&
    ensureLocalDataDir() &&
    fs.existsSync(LOCAL_OVERRIDES_FILE)
  ) {
    try {
      const raw = fs.readFileSync(LOCAL_OVERRIDES_FILE, "utf8");
      const normalized = normalizeOverrides(JSON.parse(raw));
      cachedBlobUrl = null;
      cachedOverrides = normalized;
      return cloneOverrides(normalized);
    } catch {
      return createEmptyOverrides();
    }
  }
  return cachedOverrides ? cloneOverrides(cachedOverrides) : createEmptyOverrides();
}

function sortBlobsNewestFirst<T extends { pathname: string; uploadedAt: Date }>(
  blobs: T[]
): T[] {
  return [...blobs].sort((a, b) => {
    const cmp = b.pathname.localeCompare(a.pathname);
    if (cmp !== 0) return cmp;
    return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
  });
}

export async function loadCatalogOverrides(
  forceRefresh = false
): Promise<CatalogOverrides> {
  if (hasBlobStorage()) {
    try {
      // list() queries authoritative Blob metadata (never Edge-CDN cached)
      const listed = await list({ prefix: BLOB_PREFIX, limit: 100 });
      const sorted = sortBlobsNewestFirst(listed.blobs);
      const latest = sorted[0];

      if (latest) {
        if (!forceRefresh && cachedBlobUrl === latest.url && cachedOverrides) {
          return cloneOverrides(cachedOverrides);
        }
        const res = await fetch(latest.url, { cache: "no-store" });
        if (res.ok) {
          const normalized = normalizeOverrides(await res.json());
          cachedBlobUrl = latest.url;
          cachedOverrides = normalized;
          return cloneOverrides(normalized);
        }
      }

      // First migration fallback: check legacy fixed-path blob if v2 doesn't exist yet
      const legacyListed = await list({ prefix: LEGACY_BLOB_PATH, limit: 5 });
      const legacyBlob =
        legacyListed.blobs.find((b) => b.pathname === LEGACY_BLOB_PATH) ??
        legacyListed.blobs[0];
      if (legacyBlob) {
        const res = await fetch(`${legacyBlob.url}?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const normalized = normalizeOverrides(await res.json());
          cachedBlobUrl = null;
          cachedOverrides = normalized;
          return cloneOverrides(normalized);
        }
      }

      const empty = createEmptyOverrides();
      cachedBlobUrl = null;
      cachedOverrides = empty;
      return cloneOverrides(empty);
    } catch (err) {
      console.error("[catalog-overrides] Failed reading Vercel Blob:", err);
      if (cachedOverrides) {
        return cloneOverrides(cachedOverrides);
      }
      return createEmptyOverrides();
    }
  }

  return loadLocalOverridesSync();
}

export async function saveCatalogOverrides(
  overrides: CatalogOverrides
): Promise<void> {
  const stamped: CatalogOverrides = {
    ...overrides,
    version: 1,
    updatedAt: new Date().toISOString(),
  };

  if (hasBlobStorage()) {
    // Write a new immutable snapshot URL so Vercel Edge CDN can never serve stale overrides
    const pathname = `${BLOB_PREFIX}${String(Date.now()).padStart(15, "0")}.json`;
    const blob = await put(pathname, JSON.stringify(stamped), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: true,
    });
    cachedBlobUrl = blob.url;
    cachedOverrides = cloneOverrides(stamped);

    // Keep newest 2 v2 snapshots; delete older snapshots safely in background
    try {
      const listed = await list({ prefix: BLOB_PREFIX, limit: 100 });
      const sorted = sortBlobsNewestFirst(listed.blobs);
      const stale = sorted.slice(2);
      if (stale.length > 0) {
        await del(stale.map((b) => b.url));
      }
    } catch (cleanupErr) {
      console.warn("[catalog-overrides] Old snapshot cleanup failed:", cleanupErr);
    }
    return;
  }

  cachedBlobUrl = null;
  cachedOverrides = cloneOverrides(stamped);
  if (!ensureLocalDataDir()) return;
  const tmpFile = `${LOCAL_OVERRIDES_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(stamped, null, 2), "utf8");
  fs.renameSync(tmpFile, LOCAL_OVERRIDES_FILE);
}
