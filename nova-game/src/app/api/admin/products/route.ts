import { NextRequest, NextResponse } from "next/server";
import { sanitizeText } from "@/lib/auth/crypto";
import { requireAdmin } from "@/lib/auth/session";
import {
  generateId,
  getDb,
  recordAuditLog,
  saveDb,
} from "@/lib/database/store";
import { adminProductSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = adminProductSchema.safeParse({
      ...body,
      priceVnd: Number(body.priceVnd),
      originalPriceVnd: body.originalPriceVnd ? Number(body.originalPriceVnd) : null,
      discountPercent: body.discountPercent ? Number(body.discountPercent) : null,
      sortOrder: Number(body.sortOrder || 0),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu sản phẩm không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    const newProduct = {
      id: generateId("prod"),
      gameId: parsed.data.gameId,
      productCategoryId: parsed.data.productCategoryId,
      sku: sanitizeText(parsed.data.sku).toUpperCase(),
      name: sanitizeText(parsed.data.name),
      description: sanitizeText(parsed.data.description),
      bonusLabel: parsed.data.bonusLabel ? sanitizeText(parsed.data.bonusLabel) : undefined,
      imageUrl: parsed.data.imageUrl || undefined,
      priceVnd: parsed.data.priceVnd,
      originalPriceVnd: parsed.data.originalPriceVnd ?? undefined,
      discountPercent: parsed.data.discountPercent ?? undefined,
      isAvailable: parsed.data.isAvailable,
      badge: parsed.data.badge ? sanitizeText(parsed.data.badge) : undefined,
      sortOrder: parsed.data.sortOrder,
    };

    db.products.push(newProduct);
    recordAuditLog(db, {
      actorId: admin.id,
      actorName: admin.fullName,
      action: "PRODUCT_CREATED",
      entityType: "Product",
      entityId: newProduct.id,
      details: { name: newProduct.name, priceVnd: newProduct.priceVnd },
    });
    saveDb(db);
    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Lỗi thêm sản phẩm." }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    const db = getDb();
    const prod = db.products.find((p) => p.id === id);
    if (!prod) {
      return NextResponse.json({ error: "Không tìm thấy sản phẩm." }, { status: 404 });
    }

    if (typeof body.name === "string" && body.name.trim()) prod.name = sanitizeText(body.name);
    if (typeof body.description === "string") prod.description = sanitizeText(body.description);
    if (body.priceVnd !== undefined) {
      const price = Math.round(Number(body.priceVnd));
      if (!Number.isFinite(price) || price < 1000) {
        return NextResponse.json({ error: "Giá VND phải >= 1.000 đ" }, { status: 400 });
      }
      prod.priceVnd = price;
    }
    if (body.originalPriceVnd !== undefined) {
      prod.originalPriceVnd = body.originalPriceVnd ? Math.round(Number(body.originalPriceVnd)) : undefined;
    }
    if (body.discountPercent !== undefined) {
      prod.discountPercent = body.discountPercent ? Math.round(Number(body.discountPercent)) : undefined;
    }
    if (typeof body.isAvailable === "boolean") prod.isAvailable = body.isAvailable;
    if (typeof body.imageUrl === "string") prod.imageUrl = body.imageUrl.trim() || undefined;

    recordAuditLog(db, {
      actorId: admin.id,
      actorName: admin.fullName,
      action: "PRODUCT_UPDATED",
      entityType: "Product",
      entityId: prod.id,
      details: { name: prod.name, priceVnd: prod.priceVnd, isAvailable: prod.isAvailable },
    });
    saveDb(db);
    return NextResponse.json({ product: prod });
  } catch {
    return NextResponse.json({ error: "Lỗi cập nhật sản phẩm." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID sản phẩm." }, { status: 400 });
  }

  const db = getDb();
  const target = db.products.find((p) => p.id === id);
  if (!target) {
    return NextResponse.json({ error: "Không tìm thấy sản phẩm." }, { status: 404 });
  }
  db.products = db.products.filter((p) => p.id !== id);
  recordAuditLog(db, {
    actorId: admin.id,
    actorName: admin.fullName,
    action: "PRODUCT_DELETED",
    entityType: "Product",
    entityId: id,
    details: { name: target.name },
  });
  saveDb(db);
  return NextResponse.json({ ok: true });
}
