import { NextRequest, NextResponse } from "next/server";
import { signWebhookPayload, verifyWebhookSignature } from "@/lib/auth/crypto";
import {
  generateId,
  getDb,
  recordAuditLog,
  saveDb,
} from "@/lib/database/store";

/**
 * Transparent DEMO MODE webhook simulator.
 * Disabled automatically if PAYMENT_MODE === "live".
 * Demonstrates server-side HMAC signature verification before updating paymentStatus.
 */
export async function POST(req: NextRequest) {
  if (process.env.PAYMENT_MODE === "live") {
    return NextResponse.json(
      { error: "Demo callback bị vô hiệu hóa ở chế độ Live." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const orderCode = String(body.orderCode || "").trim();
    if (!orderCode) {
      return NextResponse.json({ error: "Thiếu mã đơn hàng." }, { status: 400 });
    }

    const db = getDb();
    const order = db.orders.find((o) => o.orderCode === orderCode);
    if (!order) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng." }, { status: 404 });
    }

    // Internal signed demo payload verification
    const rawPayload = JSON.stringify({
      orderCode: order.orderCode,
      amountVnd: order.totalVnd,
      mode: "DEMO",
    });
    const sig = signWebhookPayload(rawPayload);
    if (!verifyWebhookSignature(rawPayload, sig)) {
      return NextResponse.json({ error: "Chữ ký webhook không hợp lệ." }, { status: 401 });
    }

    order.paymentStatus = "DEMO_SIMULATED";
    order.fulfillmentStatus = "PROCESSING";
    order.updatedAt = new Date().toISOString();

    const game = db.games.find((g) => g.id === order.gameId);
    if (game) {
      game.salesCount += order.items.reduce((s, i) => s + i.quantity, 0);
    }

    if (order.userId) {
      db.notifications.unshift({
        id: generateId("notif"),
        userId: order.userId,
        title: `Đơn ${order.orderCode} chuyển sang Đang xử lý (Demo)`,
        message:
          "Demo webhook đã xác thực thành công. Đây là trạng thái mô phỏng, không phải giao dịch tiền thật.",
        type: "ORDER",
        isRead: false,
        createdAt: order.updatedAt,
      });
    }

    recordAuditLog(db, {
      actorId: order.userId ?? null,
      actorName: "Demo Payment Webhook",
      action: "PAYMENT_DEMO_VERIFIED",
      entityType: "Order",
      entityId: order.orderCode,
      details: { amountVnd: order.totalVnd, paymentStatus: "DEMO_SIMULATED" },
    });

    saveDb(db);
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Lỗi xử lý Demo Webhook." },
      { status: 500 }
    );
  }
}
