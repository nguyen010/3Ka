import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/session";
import {
  generateId,
  getDb,
  recordAuditLog,
  saveDb,
} from "@/lib/database/store";
import { adminOrderStatusSchema } from "@/lib/validation/schemas";
import { ORDER_STATUS_META } from "@/lib/format";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = adminOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Trạng thái không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const order = db.orders.find((o) => o.id === id || o.orderCode === id);
    if (!order) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng." }, { status: 404 });
    }

    const previousStatus = order.fulfillmentStatus;
    order.fulfillmentStatus = parsed.data.fulfillmentStatus;
    if (parsed.data.fulfillmentStatus === "REFUNDED") {
      order.paymentStatus = "REFUNDED";
    }
    order.updatedAt = new Date().toISOString();

    if (order.userId) {
      db.notifications.unshift({
        id: generateId("notif"),
        userId: order.userId,
        title: `Cập nhật đơn hàng ${order.orderCode}`,
        message: `Trạng thái đơn của bạn vừa được chuyển sang: ${
          ORDER_STATUS_META[order.fulfillmentStatus].label
        }.`,
        type: "ORDER",
        isRead: false,
        createdAt: order.updatedAt,
      });
    }

    recordAuditLog(db, {
      actorId: admin.id,
      actorName: admin.fullName,
      action: "ORDER_STATUS_UPDATED",
      entityType: "Order",
      entityId: order.orderCode,
      details: {
        from: previousStatus,
        to: order.fulfillmentStatus,
        note: parsed.data.note || "",
      },
    });

    saveDb(db);
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật trạng thái đơn hàng." },
      { status: 500 }
    );
  }
}
