import { NextRequest, NextResponse } from "next/server";
import { sanitizeText } from "@/lib/auth/crypto";
import { requireAdmin } from "@/lib/auth/session";
import {
  generateId,
  getDb,
  recordAuditLog,
  saveDb,
} from "@/lib/database/store";
import { adminGameSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const body = await req.json();

    // Support creating a new GameCategory if action === "createCategory"
    if (body.action === "createCategory") {
      const name = sanitizeText(String(body.name || ""));
      const slug = sanitizeText(String(body.slug || ""))
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-");
      const topUpType = body.topUpType === "UID" ? "UID" : "LOGIN";
      if (name.length < 2 || slug.length < 2) {
        return NextResponse.json({ error: "Tên và slug danh mục không hợp lệ." }, { status: 400 });
      }
      const db = getDb();
      const cat = {
        id: generateId("cat"),
        slug,
        name,
        description: sanitizeText(String(body.description || "")),
        topUpType: topUpType as "LOGIN" | "UID",
        sortOrder: db.gameCategories.length + 1,
        isActive: true,
      };
      db.gameCategories.push(cat);
      recordAuditLog(db, {
        actorId: admin.id,
        actorName: admin.fullName,
        action: "CATEGORY_CREATED",
        entityType: "GameCategory",
        entityId: cat.id,
        details: { name: cat.name },
      });
      saveDb(db);
      return NextResponse.json({ category: cat }, { status: 201 });
    }

    const parsed = adminGameSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu game chưa hợp lệ." },
        { status: 400 }
      );
    }

    const db = getDb();
    if (db.games.some((g) => g.slug === parsed.data.slug)) {
      return NextResponse.json({ error: "Slug game đã tồn tại." }, { status: 409 });
    }

    const now = new Date().toISOString();
    const gameId = generateId("game");
    const newGame = {
      id: gameId,
      slug: parsed.data.slug,
      name: sanitizeText(parsed.data.name),
      subtitle: sanitizeText(parsed.data.subtitle || `${parsed.data.topUpType} Top-Up`),
      topUpType: parsed.data.topUpType,
      categoryId: parsed.data.categoryId,
      iconUrl: parsed.data.iconUrl,
      bannerUrl: parsed.data.bannerUrl,
      shortDescription: sanitizeText(parsed.data.shortDescription),
      fullDescription: sanitizeText(parsed.data.fullDescription || parsed.data.shortDescription),
      accentColor: parsed.data.accentColor,
      gradientFrom: "#311B6B",
      gradientTo: "#130D2E",
      rating: 5.0,
      salesCount: 0,
      isFeatured: parsed.data.isFeatured,
      isPopular: parsed.data.isPopular,
      isActive: parsed.data.isActive,
      servers: parsed.data.servers,
      features: ["Chính hãng · Bảo mật cao", "Hỗ trợ 1-1 bởi đội ngũ 3K"],
      notices: ["Kiểm tra kỹ thông tin tài khoản và máy chủ trước khi đặt nạp."],
      createdAt: now,
    };

    db.games.push(newGame);
    // Create default product category for new game
    db.productCategories.push({
      id: generateId("pcat"),
      gameId,
      slug: "goi-nap-chinh",
      name: "Gói nạp chính",
      sortOrder: 1,
    });

    recordAuditLog(db, {
      actorId: admin.id,
      actorName: admin.fullName,
      action: "GAME_CREATED",
      entityType: "Game",
      entityId: newGame.id,
      details: { name: newGame.name, slug: newGame.slug },
    });
    saveDb(db);
    return NextResponse.json({ game: newGame }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Lỗi tạo tựa game." }, { status: 500 });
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
    const game = db.games.find((g) => g.id === id);
    if (!game) {
      return NextResponse.json({ error: "Không tìm thấy tựa game." }, { status: 404 });
    }

    if (typeof body.name === "string" && body.name.trim()) game.name = sanitizeText(body.name);
    if (typeof body.shortDescription === "string")
      game.shortDescription = sanitizeText(body.shortDescription);
    if (typeof body.iconUrl === "string" && body.iconUrl.trim()) game.iconUrl = body.iconUrl.trim();
    if (typeof body.bannerUrl === "string" && body.bannerUrl.trim()) game.bannerUrl = body.bannerUrl.trim();
    if (body.topUpType === "LOGIN" || body.topUpType === "UID") game.topUpType = body.topUpType;
    if (typeof body.isFeatured === "boolean") game.isFeatured = body.isFeatured;
    if (typeof body.isPopular === "boolean") game.isPopular = body.isPopular;
    if (typeof body.isActive === "boolean") game.isActive = body.isActive;

    recordAuditLog(db, {
      actorId: admin.id,
      actorName: admin.fullName,
      action: "GAME_UPDATED",
      entityType: "Game",
      entityId: game.id,
      details: { name: game.name, topUpType: game.topUpType, isFeatured: game.isFeatured },
    });
    saveDb(db);
    return NextResponse.json({ game });
  } catch {
    return NextResponse.json({ error: "Lỗi cập nhật tựa game." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID game." }, { status: 400 });
  }
  const db = getDb();
  const target = db.games.find((g) => g.id === id);
  if (!target) {
    return NextResponse.json({ error: "Không tìm thấy tựa game." }, { status: 404 });
  }

  db.games = db.games.filter((g) => g.id !== id);
  db.products = db.products.filter((p) => p.gameId !== id);
  db.productCategories = db.productCategories.filter((c) => c.gameId !== id);

  recordAuditLog(db, {
    actorId: admin.id,
    actorName: admin.fullName,
    action: "GAME_DELETED",
    entityType: "Game",
    entityId: id,
    details: { name: target.name },
  });
  saveDb(db);
  return NextResponse.json({ ok: true });
}
