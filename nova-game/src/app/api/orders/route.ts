import { NextRequest, NextResponse } from "next/server";
import { sanitizeText } from "@/lib/auth/crypto";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getCurrentUserRecord } from "@/lib/auth/session";
import {
  calculateCouponDiscount,
  generateId,
  generateOrderCode,
  getDb,
  maskEmail,
  recordAuditLog,
  saveDb,
} from "@/lib/database/store";
import { createOrderSchema } from "@/lib/validation/schemas";
import type { Order, OrderItem } from "@/types";

export async function GET(req: NextRequest) {
  const user = await getCurrentUserRecord();
  const orderCode = req.nextUrl.searchParams.get("code")?.trim();
  const db = getDb();

  if (orderCode) {
    const found = db.orders.find(
      (o) => o.orderCode.toUpperCase() === orderCode.toUpperCase()
    );
    if (!found) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng." }, { status: 404 });
    }
    // Only allow owner or admin to see full details; guest gets limited status view
    if (user && (user.role === "ADMIN" || found.userId === user.id)) {
      return NextResponse.json({ order: found });
    }
    return NextResponse.json({
      order: {
        orderCode: found.orderCode,
        gameName: found.gameName,
        topUpType: found.topUpType,
        totalVnd: found.totalVnd,
        paymentStatus: found.paymentStatus,
        fulfillmentStatus: found.fulfillmentStatus,
        createdAt: found.createdAt,
      },
    });
  }

  if (!user) {
    return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
  }

  const orders =
    user.role === "ADMIN"
      ? db.orders
      : db.orders.filter(
          (o) =>
            o.userId === user.id ||
            o.customerEmail.toLowerCase() === user.email.toLowerCase()
        );

  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`order:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Bạn thao tác quá nhanh. Vui lòng chờ ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin đặt đơn chưa hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const currentUser = await getCurrentUserRecord();

    // Server-side authoritative pricing & availability check (anti-tampering)
    const orderItems: OrderItem[] = [];
    let subtotalVnd = 0;
    let discountVnd = 0;
    let primaryGameId = "";
    let primaryGameName = "";

    for (const reqItem of parsed.data.items) {
      const product = db.products.find((p) => p.id === reqItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Sản phẩm (${reqItem.productId}) không tồn tại trên hệ thống.` },
          { status: 400 }
        );
      }
      if (!product.isAvailable) {
        return NextResponse.json(
          { error: `Gói "${product.name}" hiện tạm hết hàng.` },
          { status: 400 }
        );
      }
      const game = db.games.find((g) => g.id === product.gameId && g.isActive);
      if (!game) {
        return NextResponse.json(
          { error: "Tựa game của gói nạp này hiện không hoạt động." },
          { status: 400 }
        );
      }
      if (!primaryGameId) {
        primaryGameId = game.id;
        primaryGameName = game.name;
      }

      const lineSubtotal = product.priceVnd * reqItem.quantity;
      subtotalVnd += lineSubtotal;
      if (product.originalPriceVnd && product.originalPriceVnd > product.priceVnd) {
        discountVnd += (product.originalPriceVnd - product.priceVnd) * reqItem.quantity;
      }

      orderItems.push({
        id: generateId("oi"),
        productId: product.id,
        gameId: game.id,
        gameName: game.name,
        productName: product.name,
        unitPriceVnd: product.priceVnd,
        quantity: reqItem.quantity,
        subtotalVnd: lineSubtotal,
      });
    }

    // Validate coupon server-side
    let couponDiscountVnd = 0;
    let appliedCouponCode: string | undefined;
    if (parsed.data.couponCode && parsed.data.couponCode.trim()) {
      const cpn = calculateCouponDiscount(
        db,
        parsed.data.couponCode,
        subtotalVnd
      );
      if (!cpn.valid) {
        return NextResponse.json({ error: cpn.message }, { status: 400 });
      }
      couponDiscountVnd = cpn.discountVnd;
      appliedCouponCode = cpn.couponCode;
      const cpnRecord = db.coupons.find((c) => c.code === cpn.couponCode);
      if (cpnRecord) {
        cpnRecord.usedCount += 1;
      }
    }

    const totalVnd = Math.max(0, subtotalVnd - couponDiscountVnd);
    const now = new Date().toISOString();
    const orderCode = generateOrderCode();

    const newOrder: Order = {
      id: generateId("ord"),
      orderCode,
      userId: currentUser?.id ?? null,
      customerEmail: parsed.data.customerEmail.toLowerCase(),
      customerContact: sanitizeText(parsed.data.customerContact),
      gameId: primaryGameId,
      gameName: primaryGameName,
      topUpType: parsed.data.topUpType,
      gameUid: parsed.data.gameUid ? sanitizeText(parsed.data.gameUid) : undefined,
      gameServer: sanitizeText(parsed.data.gameServer),
      loginAccountEmail: parsed.data.loginAccountEmail
        ? maskEmail(sanitizeText(parsed.data.loginAccountEmail))
        : undefined,
      authWorkflowMethod: parsed.data.authWorkflowMethod,
      consentAccepted: parsed.data.consentAccepted,
      customerNote: parsed.data.customerNote
        ? sanitizeText(parsed.data.customerNote)
        : undefined,
      subtotalVnd,
      discountVnd,
      couponDiscountVnd,
      couponCode: appliedCouponCode,
      totalVnd,
      paymentMethod: parsed.data.paymentMethod,
      // Never mark paid on frontend creation — always starts as PENDING_PAYMENT
      paymentStatus: "PENDING",
      fulfillmentStatus: "PENDING_PAYMENT",
      isDemoOrder: process.env.PAYMENT_MODE !== "live",
      items: orderItems,
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(newOrder);
    if (currentUser) {
      db.notifications.unshift({
        id: generateId("notif"),
        userId: currentUser.id,
        title: `Đã tiếp nhận đơn hàng ${orderCode}`,
        message: `Đơn ${primaryGameName} trị giá ${new Intl.NumberFormat("vi-VN").format(
          totalVnd
        )} đ đang chờ xác nhận thanh toán.`,
        type: "ORDER",
        isRead: false,
        createdAt: now,
      });
    }

    recordAuditLog(db, {
      actorId: currentUser?.id ?? null,
      actorName: currentUser?.fullName ?? parsed.data.customerEmail,
      action: "ORDER_CREATED",
      entityType: "Order",
      entityId: newOrder.orderCode,
      details: { totalVnd, paymentMethod: newOrder.paymentMethod, isDemoOrder: newOrder.isDemoOrder },
    });

    saveDb(db);
    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Đã xảy ra lỗi khi khởi tạo đơn hàng." },
      { status: 500 }
    );
  }
}
