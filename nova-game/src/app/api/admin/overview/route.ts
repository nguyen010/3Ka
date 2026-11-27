import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import {
  getDashboardStats,
  getDb,
  getResolvedGames,
  toPublicUser,
} from "@/lib/database/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Chỉ quản trị viên mới có quyền truy cập." },
      { status: 403 }
    );
  }

  const db = getDb();
  return NextResponse.json({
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
  });
}
