import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { sanitizeText } from "@/lib/auth/crypto";
import { requireAdmin } from "@/lib/auth/session";
import {
  generateId,
  getLiveDb,
  isPersistentStorageReady,
  mutateCatalogOverrides,
} from "@/lib/database/store";
import { resolveGameAssets } from "@/lib/database/game-assets";
import { adminGameSchema } from "@/lib/validation/schemas";
import type { Game } from "@/types";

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
        return NextResponse.json(
          { error: "Tên và slug danh mục không hợp lệ." },
          { status: 400 }
        );
      }

      let createdCat = null as null | {
        id: string;
        slug: string;
        name: string;
        description: string;
        topUpType: "LOGIN" | "UID";
        sortOrder: number;
        isActive: boolean;
      };

      await mutateCatalogOverrides((ov, currentDb) => {
        createdCat = {
          id: generateId("cat"),
          slug,
          name,
          description: sanitizeText(String(body.description || "")),
          topUpType,
          sortOrder: currentDb.gameCategories.length + 1,
          isActive: true,
        };
        ov.addedGameCategories.push(createdCat);
      });

      revalidatePath("/");
      revalidatePath("/games");
      return NextResponse.json({ category: createdCat }, { status: 201 });
    }

    const parsed = adminGameSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu game chưa hợp lệ." },
        { status: 400 }
      );
    }

    let newGame: Game | null = null;
    const nextDb = await mutateCatalogOverrides((ov, currentDb) => {
      if (currentDb.games.some((g) => g.slug === parsed.data.slug)) {
        throw new Error("SLUG_EXISTS");
      }

      const now = new Date().toISOString();
      const gameId = generateId("game");
      const fallbackDesc =
        parsed.data.shortDescription?.trim() ||
        `Dịch vụ nạp ${parsed.data.name} (${parsed.data.topUpType}) chính hãng tại 3KNapGame.`;

      newGame = {
        id: gameId,
        slug: parsed.data.slug,
        name: sanitizeText(parsed.data.name),
        subtitle: sanitizeText(
          parsed.data.subtitle || `${parsed.data.topUpType} Top-Up`
        ),
        topUpType: parsed.data.topUpType,
        categoryId: parsed.data.categoryId,
        iconUrl: parsed.data.iconUrl?.trim() || "/images/owner-3k.jpg",
        bannerUrl: parsed.data.bannerUrl?.trim() || "/images/promo-nebula.jpg",
        shortDescription: sanitizeText(fallbackDesc),
        fullDescription: sanitizeText(
          parsed.data.fullDescription || fallbackDesc
        ),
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
        notices: [
          "Kiểm tra kỹ thông tin tài khoản và máy chủ trước khi đặt nạp.",
        ],
        createdAt: now,
      };

      ov.addedGames.push(newGame);
      ov.addedProductCategories.push({
        id: generateId("pcat"),
        gameId,
        slug: "goi-nap-chinh",
        name: "Gói nạp chính",
        sortOrder: 1,
      });
    });

    if (!newGame) {
      return NextResponse.json(
        { error: "Không thể tạo tựa game." },
        { status: 500 }
      );
    }

    const createdId = (newGame as Game).id;
    const savedGame =
      nextDb.games.find((g) => g.id === createdId) || newGame;

    revalidatePath("/");
    revalidatePath("/games");
    revalidatePath(`/games/${savedGame.slug}`);

    return NextResponse.json(
      {
        game: resolveGameAssets(savedGame),
        persistentStorage: isPersistentStorageReady(),
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "SLUG_EXISTS") {
      return NextResponse.json(
        { error: "Slug game đã tồn tại." },
        { status: 409 }
      );
    }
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
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID game." }, { status: 400 });
    }

    const patch: Partial<Game> = {};
    if (typeof body.name === "string" && body.name.trim()) {
      patch.name = sanitizeText(body.name);
    }
    if (typeof body.subtitle === "string") {
      patch.subtitle = sanitizeText(body.subtitle);
    }
    if (typeof body.shortDescription === "string") {
      patch.shortDescription = sanitizeText(body.shortDescription);
    }
    if (typeof body.fullDescription === "string") {
      patch.fullDescription = sanitizeText(body.fullDescription);
    }
    if (typeof body.iconUrl === "string" && body.iconUrl.trim()) {
      patch.iconUrl = body.iconUrl.trim();
    }
    if (typeof body.bannerUrl === "string" && body.bannerUrl.trim()) {
      patch.bannerUrl = body.bannerUrl.trim();
    }
    if (body.topUpType === "LOGIN" || body.topUpType === "UID") {
      patch.topUpType = body.topUpType;
      patch.categoryId = body.topUpType === "UID" ? "cat_uid" : "cat_login";
    }
    if (typeof body.isFeatured === "boolean") patch.isFeatured = body.isFeatured;
    if (typeof body.isPopular === "boolean") patch.isPopular = body.isPopular;
    if (typeof body.isActive === "boolean") patch.isActive = body.isActive;

    let gameSlug = "";
    const nextDb = await mutateCatalogOverrides((ov, currentDb) => {
      const existing = currentDb.games.find((g) => g.id === id);
      if (!existing) {
        throw new Error("GAME_NOT_FOUND");
      }
      gameSlug = existing.slug;

      const addedIdx = ov.addedGames.findIndex((g) => g.id === id);
      if (addedIdx >= 0) {
        ov.addedGames[addedIdx] = { ...ov.addedGames[addedIdx], ...patch };
      }
      ov.updatedGames[id] = {
        ...(ov.updatedGames[id] || {}),
        ...patch,
      };
    });

    const updated = nextDb.games.find((g) => g.id === id);
    revalidatePath("/");
    revalidatePath("/games");
    if (gameSlug) revalidatePath(`/games/${gameSlug}`);

    return NextResponse.json({
      game: updated ? resolveGameAssets(updated) : null,
      persistentStorage: isPersistentStorageReady(),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "GAME_NOT_FOUND") {
      return NextResponse.json(
        { error: "Không tìm thấy tựa game." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Lỗi cập nhật tựa game." },
      { status: 500 }
    );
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

  const currentDb = await getLiveDb(true);
  const target = currentDb.games.find((g) => g.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Không tìm thấy tựa game." },
      { status: 404 }
    );
  }

  await mutateCatalogOverrides((ov) => {
    ov.addedGames = ov.addedGames.filter((g) => g.id !== id);
    ov.addedProductCategories = ov.addedProductCategories.filter(
      (c) => c.gameId !== id
    );
    ov.addedProducts = ov.addedProducts.filter((p) => p.gameId !== id);
    delete ov.updatedGames[id];
    if (!ov.deletedGameIds.includes(id)) {
      ov.deletedGameIds.push(id);
    }
  });

  revalidatePath("/");
  revalidatePath("/games");
  revalidatePath(`/games/${target.slug}`);

  return NextResponse.json({
    ok: true,
    persistentStorage: isPersistentStorageReady(),
  });
}
