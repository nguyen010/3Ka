import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import {
  getDashboardStats,
  getLiveDb,
  getResolvedGames,
  isPersistentStorageReady,
  toPublicUser,
} from "@/lib/database/store";
import { hasBlobStorage } from "@/lib/database/catalog-overrides";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Chỉ quản trị viên mới có quyền truy cập." },
      { status: 403 }
    );
  }

  const db = await getLiveDb(true);
  return NextResponse.json(
    {
      persistentStorage: isPersistentStorageReady(),
      blobConnected: hasBlobStorage(),
      stats: getDashboardStats(db),
      gameCategories: db.gameCategories,
      games: getResolvedGames(db),
      productCategories: db.productCategories,
      products: db.products,
      orders: db.orders,
      users: db.users.map(toPublicUser),
      settings: db.settings,
      promotions: db.promotions,
      coupons: db.coupons,
      tickets: db.tickets,
      auditLogs: db.auditLogs.slice(0, 60),
    },
    { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
  );
}
