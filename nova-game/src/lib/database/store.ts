import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createInitialSeedData } from "@/config/seed-data";
import {
  type CatalogOverrides,
  isPersistentStorageReady,
  loadCatalogOverrides,
  loadLocalOverridesSync,
  saveCatalogOverrides,
} from "@/lib/database/catalog-overrides";
import {
  resolveGameAssets,
  resolveGameProducts,
} from "@/lib/database/game-assets";
import type {
  AuditLog,
  DatabaseState,
  Game,
  GameWithDetails,
  Order,
  OrderStatus,
  UserPublic,
  UserRecord,
} from "@/types";

export { isPersistentStorageReady };

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "3k-game-db.json");
const IS_READONLY_ENV =
  process.env.VERCEL === "1" ||
  process.env.GITHUB_PAGES === "true" ||
  process.env.NETLIFY === "true";

let cachedDb: DatabaseState | null = null;

function ensureDataDir(): boolean {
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

export function getDb(): DatabaseState {
  if (cachedDb) return cachedDb;
  if (!IS_READONLY_ENV && ensureDataDir() && fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed.settings) {
        let dirty = false;
        if (Array.isArray(parsed.settings.socialLinks)) {
          const cleaned = parsed.settings.socialLinks.filter(
            (s) => !String(s.url || "").includes("61579360471944")
          );
          if (cleaned.length !== parsed.settings.socialLinks.length) {
            parsed.settings.socialLinks = cleaned;
            dirty = true;
          }
        }
        if (
          parsed.settings.siteName === "3K Game" ||
          parsed.settings.siteName === "3KNapGame"
        ) {
          parsed.settings.siteName = "3K";
          dirty = true;
        }
        if (
          parsed.settings.heroTitle === "3K Game" ||
          parsed.settings.heroTitle === "3KNapGame"
        ) {
          parsed.settings.heroTitle = "3K";
          dirty = true;
        }
        if (
          parsed.settings.footerDescription?.includes("3K Game") ||
          parsed.settings.footerDescription?.includes("3KNapGame")
        ) {
          parsed.settings.footerDescription = parsed.settings.footerDescription
            .replaceAll("3KNapGame", "3K")
            .replaceAll("3K Game", "3K");
          dirty = true;
        }
        if (
          parsed.settings.announcementText?.includes("3K Game") ||
          parsed.settings.announcementText?.includes("3KNapGame")
        ) {
          parsed.settings.announcementText = parsed.settings.announcementText
            .replaceAll("3KNapGame", "3K")
            .replaceAll("3K Game", "3K");
          dirty = true;
        }
        if (dirty) saveDb(parsed);
      }
      cachedDb = parsed;
      return cachedDb;
    } catch {
      // Fallback to fresh seed if file is corrupted
    }
  }
  const initial = createInitialSeedData();
  saveDb(initial);
  return initial;
}

export function saveDb(state: DatabaseState): void {
  cachedDb = state;
  if (!ensureDataDir()) return;
  try {
    const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), "utf8");
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
    // Gracefully stay in-memory on read-only serverless filesystems
  }
}

export function toPublicUser(user: UserRecord): UserPublic {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    phone: user.phone,
    walletBalance: user.walletBalance,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(6).toString("hex")}`;
}

export function generateOrderCode(): string {
  const d = new Date();
  const datePart = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
    d.getDate()
  ).padStart(2, "0")}`;
  const rand = crypto.randomInt(1000, 9999);
  return `3KGAME-${datePart}-${rand}`;
}

export function recordAuditLog(
  db: DatabaseState,
  entry: Omit<AuditLog, "id" | "createdAt">
) {
  db.auditLogs.unshift({
    ...entry,
    id: generateId("aud"),
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 250) {
    db.auditLogs = db.auditLogs.slice(0, 250);
  }
}

export function getResolvedGames(db: DatabaseState): Game[] {
  return db.games.map(resolveGameAssets);
}

export function applyOverridesToDb(
  base: DatabaseState,
  ov: CatalogOverrides
): DatabaseState {
  const deletedGameSet = new Set(ov.deletedGameIds);
  const deletedProdSet = new Set(ov.deletedProductIds);

  const gameCategories = [...base.gameCategories];
  for (const cat of ov.addedGameCategories) {
    if (!gameCategories.some((c) => c.id === cat.id)) {
      gameCategories.push(cat);
    }
  }

  const productCategories = [...base.productCategories].filter(
    (c) => !deletedGameSet.has(c.gameId)
  );
  for (const pcat of ov.addedProductCategories) {
    if (
      !deletedGameSet.has(pcat.gameId) &&
      !productCategories.some((c) => c.id === pcat.id)
    ) {
      productCategories.push(pcat);
    }
  }

  const baseGames = base.games
    .filter((g) => !deletedGameSet.has(g.id))
    .map((g) => {
      const patch = ov.updatedGames[g.id];
      return patch ? { ...g, ...patch } : g;
    });

  const extraGames = ov.addedGames
    .filter(
      (g) =>
        !deletedGameSet.has(g.id) &&
        !baseGames.some((bg) => bg.id === g.id || bg.slug === g.slug)
    )
    .map((g) => {
      const patch = ov.updatedGames[g.id];
      return patch ? { ...g, ...patch } : g;
    });

  const games = [...baseGames, ...extraGames];

  const baseProducts = base.products
    .filter((p) => !deletedProdSet.has(p.id) && !deletedGameSet.has(p.gameId))
    .map((p) => {
      const patch = ov.updatedProducts[p.id];
      return patch ? { ...p, ...patch } : p;
    });

  const extraProducts = ov.addedProducts
    .filter(
      (p) =>
        !deletedProdSet.has(p.id) &&
        !deletedGameSet.has(p.gameId) &&
        !baseProducts.some((bp) => bp.id === p.id)
    )
    .map((p) => {
      const patch = ov.updatedProducts[p.id];
      return patch ? { ...p, ...patch } : p;
    });

  const products = [...baseProducts, ...extraProducts];

  const settings = ov.updatedSettings
    ? {
        ...base.settings,
        ...ov.updatedSettings,
        bankInfo: ov.updatedSettings.bankInfo
          ? { ...base.settings.bankInfo, ...ov.updatedSettings.bankInfo }
          : base.settings.bankInfo,
      }
    : base.settings;

  return {
    ...base,
    gameCategories,
    productCategories,
    games,
    products,
    settings,
  };
}

export async function getLiveDb(forceRefresh = false): Promise<DatabaseState> {
  const base = createInitialSeedData();
  const ov = await loadCatalogOverrides(forceRefresh);
  const merged = applyOverridesToDb(base, ov);
  // Preserve any in-memory runtime orders/tickets/users when local file DB exists
  const current = getDb();
  return {
    ...merged,
    users: current.users,
    orders: current.orders,
    transactions: current.transactions,
    tickets: current.tickets,
    notifications: current.notifications,
    coupons: current.coupons,
    auditLogs: current.auditLogs,
  };
}

export async function mutateCatalogOverrides(
  mutator: (ov: CatalogOverrides, currentDb: DatabaseState) => void
): Promise<DatabaseState> {
  const ov = await loadCatalogOverrides(true);
  const base = createInitialSeedData();
  const currentDb = applyOverridesToDb(base, ov);
  mutator(ov, currentDb);
  await saveCatalogOverrides(ov);
  const nextDb = applyOverridesToDb(createInitialSeedData(), ov);
  // Sync local runtime cache so getDb() also reflects latest overrides
  if (cachedDb) {
    cachedDb = {
      ...cachedDb,
      gameCategories: nextDb.gameCategories,
      productCategories: nextDb.productCategories,
      games: nextDb.games,
      products: nextDb.products,
      settings: nextDb.settings,
    };
  }
  return nextDb;
}

export async function getLiveGameWithDetailsBySlug(
  slug: string
): Promise<GameWithDetails | null> {
  const db = await getLiveDb();
  const rawGame = db.games.find((g) => g.slug === slug && g.isActive);
  if (!rawGame) return null;
  const game = resolveGameAssets(rawGame);
  const productCategories = db.productCategories
    .filter((pc) => pc.gameId === game.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const rawProducts = db.products
    .filter((p) => p.gameId === game.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const products = resolveGameProducts(game, rawProducts);
  return { ...game, productCategories, products };
}

export function getGameWithDetailsBySlug(slug: string): GameWithDetails | null {
  const baseDb = getDb();
  const ov = loadLocalOverridesSync();
  const db = applyOverridesToDb(baseDb, ov);
  const rawGame = db.games.find((g) => g.slug === slug && g.isActive);
  if (!rawGame) return null;
  const game = resolveGameAssets(rawGame);
  const productCategories = db.productCategories
    .filter((pc) => pc.gameId === game.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const rawProducts = db.products
    .filter((p) => p.gameId === game.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const products = resolveGameProducts(game, rawProducts);
  return { ...game, productCategories, products };
}

export function calculateCouponDiscount(
  db: DatabaseState,
  code: string | undefined,
  subtotalVnd: number
): { valid: boolean; discountVnd: number; message: string; couponCode?: string } {
  if (!code || !code.trim()) {
    return { valid: true, discountVnd: 0, message: "" };
  }
  const normalized = code.trim().toUpperCase();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalized);
  if (!coupon || !coupon.isActive) {
    return { valid: false, discountVnd: 0, message: "Mã giảm giá không tồn tại hoặc đã tắt." };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { valid: false, discountVnd: 0, message: "Mã giảm giá đã hết hạn sử dụng." };
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discountVnd: 0, message: "Mã giảm giá đã hết lượt sử dụng." };
  }
  if (subtotalVnd < coupon.minOrderVnd) {
    return {
      valid: false,
      discountVnd: 0,
      message: `Đơn hàng tối thiểu ${new Intl.NumberFormat("vi-VN").format(
        coupon.minOrderVnd
      )} đ mới áp dụng được mã ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.discountType === "PERCENT") {
    discount = Math.round((subtotalVnd * coupon.discountValue) / 100);
    if (coupon.maxDiscountVnd && discount > coupon.maxDiscountVnd) {
      discount = coupon.maxDiscountVnd;
    }
  } else {
    discount = Math.min(coupon.discountValue, subtotalVnd);
  }

  return {
    valid: true,
    discountVnd: discount,
    couponCode: coupon.code,
    message: `Áp dụng thành công mã ${coupon.code} (-${new Intl.NumberFormat("vi-VN").format(
      discount
    )} đ)`,
  };
}

export function getDashboardStats(db: DatabaseState) {
  const paidStatuses: OrderStatus[] = ["PAID", "PROCESSING", "COMPLETED"];
  const totalRevenueVnd = db.orders
    .filter((o) => paidStatuses.includes(o.fulfillmentStatus))
    .reduce((sum, o) => sum + o.totalVnd, 0);
  const totalOrders = db.orders.length;
  const pendingOrders = db.orders.filter(
    (o) => o.fulfillmentStatus === "PENDING_PAYMENT" || o.fulfillmentStatus === "PROCESSING"
  ).length;
  const completedOrders = db.orders.filter(
    (o) => o.fulfillmentStatus === "COMPLETED"
  ).length;
  const registeredCustomers = db.users.filter((u) => u.role === "CUSTOMER").length;
  const popularGames = [...db.games]
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 5)
    .map((g) => ({
      id: g.id,
      slug: g.slug,
      name: g.name,
      topUpType: g.topUpType,
      salesCount: g.salesCount,
      iconUrl: g.iconUrl,
    }));

  return {
    totalRevenueVnd,
    totalOrders,
    pendingOrders,
    completedOrders,
    registeredCustomers,
    popularGames,
  };
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const visible = local.slice(0, Math.min(3, local.length));
  return `${visible}***@${domain}`;
}

export function sanitizeOrderForCustomer(order: Order): Order {
  return { ...order };
}
