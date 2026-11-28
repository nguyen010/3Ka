import fs from "fs";
import path from "path";
import { get, list, put } from "@vercel/blob";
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

const BLOB_PATH = "3knapgame/catalog-overrides.json";
const DATA_DIR = path.join(process.cwd(), ".data");
const LOCAL_OVERRIDES_FILE = path.join(DATA_DIR, "3k-catalog-overrides.json");
const IS_READONLY_ENV =
  process.env.VERCEL === "1" ||
  process.env.GITHUB_PAGES === "true" ||
  process.env.NETLIFY === "true";

const CACHE_TTL_MS = 5_000;
let cachedOverrides: CatalogOverrides | null = null;
let cachedAt = 0;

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
  cachedOverrides = null;
  cachedAt = 0;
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
      cachedOverrides = normalized;
      cachedAt = Date.now();
      return cloneOverrides(normalized);
    } catch {
      return createEmptyOverrides();
    }
  }
  return cachedOverrides ? cloneOverrides(cachedOverrides) : createEmptyOverrides();
}

export async function loadCatalogOverrides(
  forceRefresh = false
): Promise<CatalogOverrides> {
  if (
    !forceRefresh &&
    cachedOverrides &&
    Date.now() - cachedAt < CACHE_TTL_MS
  ) {
    return cloneOverrides(cachedOverrides);
  }

  if (hasBlobStorage()) {
    try {
      const result = await get(BLOB_PATH, {
        access: "public",
        useCache: false,
      });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        const normalized = normalizeOverrides(JSON.parse(text));
        cachedOverrides = normalized;
        cachedAt = Date.now();
        return cloneOverrides(normalized);
      }

      // Fallback lookup via list in case path differs slightly
      const listed = await list({ prefix: BLOB_PATH, limit: 1 });
      const blob =
        listed.blobs.find((b) => b.pathname === BLOB_PATH) ?? listed.blobs[0];
      if (!blob) {
        const empty = createEmptyOverrides();
        cachedOverrides = empty;
        cachedAt = Date.now();
        return cloneOverrides(empty);
      }
      const res = await fetch(`${blob.url}?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const normalized = normalizeOverrides(await res.json());
        cachedOverrides = normalized;
        cachedAt = Date.now();
        return cloneOverrides(normalized);
      }
    } catch (err) {
      console.error("[catalog-overrides] Failed reading Vercel Blob:", err);
      if (cachedOverrides) {
        return cloneOverrides(cachedOverrides);
      }
    }
    return createEmptyOverrides();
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
  cachedOverrides = cloneOverrides(stamped);
  cachedAt = Date.now();

  if (hasBlobStorage()) {
    await put(BLOB_PATH, JSON.stringify(stamped), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    return;
  }

  if (!ensureLocalDataDir()) return;
  const tmpFile = `${LOCAL_OVERRIDES_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(stamped, null, 2), "utf8");
  fs.renameSync(tmpFile, LOCAL_OVERRIDES_FILE);
}
