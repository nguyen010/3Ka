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
import { resolveGameAssets, resolveGameProducts } from "@/lib/database/game-assets";
import { adminProductSchema } from "@/lib/validation/schemas";
import type { Product } from "@/types";

function revalidateCatalogPaths(slug?: string) {
  revalidatePath("/");
  revalidatePath("/games");
  if (slug) {
    revalidatePath(`/games/${slug}`);
  }
}

function makeSkuFromName(gameSlug: string, name: string): string {
  const prefix = gameSlug
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 6);
  const slugPart = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toUpperCase()
    .slice(0, 14);
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix || "3K"}-${slugPart || "PACK"}-${suffix}`;
}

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
      originalPriceVnd:
        body.originalPriceVnd !== undefined &&
        body.originalPriceVnd !== null &&
        body.originalPriceVnd !== ""
          ? Number(body.originalPriceVnd)
          : null,
      discountPercent:
        body.discountPercent !== undefined &&
        body.discountPercent !== null &&
        body.discountPercent !== ""
          ? Number(body.discountPercent)
          : null,
      sortOrder:
        body.sortOrder !== undefined && body.sortOrder !== ""
          ? Number(body.sortOrder)
          : undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Dữ liệu sản phẩm không hợp lệ.",
        },
        { status: 400 }
      );
    }

    let createdRaw: Product | null = null;
    let gameSlug = "";

    const nextDb = await mutateCatalogOverrides((ov, currentDb) => {
      const game = currentDb.games.find((g) => g.id === parsed.data.gameId);
      if (!game) {
        throw new Error("GAME_NOT_FOUND");
      }
      gameSlug = game.slug;

      const gameProducts = currentDb.products.filter(
        (p) => p.gameId === game.id
      );
      const maxSort = gameProducts.reduce(
        (m, p) => Math.max(m, p.sortOrder || 0),
        0
      );

      const fallbackCategory =
        currentDb.productCategories.find(
          (c) => c.id === parsed.data.productCategoryId
        ) ||
        currentDb.productCategories.find((c) => c.gameId === game.id);

      const rawSku = parsed.data.sku
        ? sanitizeText(parsed.data.sku).toUpperCase()
        : makeSkuFromName(game.slug, parsed.data.name);

      createdRaw = {
        id: generateId("prod"),
        gameId: game.id,
        productCategoryId: fallbackCategory?.id || parsed.data.productCategoryId,
        sku: rawSku,
        name: sanitizeText(parsed.data.name),
        description: sanitizeText(parsed.data.description || ""),
        bonusLabel: parsed.data.bonusLabel
          ? sanitizeText(parsed.data.bonusLabel)
          : undefined,
        imageUrl: parsed.data.imageUrl?.trim() || undefined,
        priceVnd: parsed.data.priceVnd,
        originalPriceVnd: parsed.data.originalPriceVnd ?? undefined,
        discountPercent: parsed.data.discountPercent ?? undefined,
        isAvailable: parsed.data.isAvailable,
        badge: parsed.data.badge ? sanitizeText(parsed.data.badge) : undefined,
        sortOrder:
          typeof parsed.data.sortOrder === "number"
            ? parsed.data.sortOrder
            : maxSort + 1,
      };

      ov.addedProducts.push(createdRaw);
    });

    if (!createdRaw) {
      return NextResponse.json(
        { error: "Không thể tạo gói nạp." },
        { status: 500 }
      );
    }

    const createdId = (createdRaw as Product).id;
    const game = nextDb.games.find((g) => g.id === parsed.data.gameId);
    const resolvedProduct = game
      ? resolveGameProducts(resolveGameAssets(game), [createdRaw])[0]
      : nextDb.products.find((p) => p.id === createdId) || createdRaw;

    revalidateCatalogPaths(gameSlug);
    return NextResponse.json(
      {
        product: resolvedProduct,
        persistentStorage: isPersistentStorageReady(),
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "GAME_NOT_FOUND") {
      return NextResponse.json(
        { error: "Không tìm thấy tựa game." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Lỗi thêm gói nạp." },
      { status: 500 }
    );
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
      return NextResponse.json({ error: "Thiếu ID sản phẩm." }, { status: 400 });
    }

    const patch: Partial<Product> = {};
    if (typeof body.name === "string" && body.name.trim()) {
      patch.name = sanitizeText(body.name);
    }
    if (typeof body.description === "string") {
      patch.description = sanitizeText(body.description);
    }
    if (typeof body.productCategoryId === "string" && body.productCategoryId.trim()) {
      patch.productCategoryId = body.productCategoryId.trim();
    }
    if (body.priceVnd !== undefined) {
      const price = Math.round(Number(body.priceVnd));
      if (!Number.isFinite(price) || price < 0 || price > 100_000_000) {
        return NextResponse.json(
          { error: "Giá VND phải từ 0 (Liên hệ) đến 100.000.000 đ" },
          { status: 400 }
        );
      }
      patch.priceVnd = price;
    }
    if (body.originalPriceVnd !== undefined) {
      patch.originalPriceVnd = body.originalPriceVnd
        ? Math.round(Number(body.originalPriceVnd))
        : undefined;
    }
    if (body.discountPercent !== undefined) {
      patch.discountPercent = body.discountPercent
        ? Math.round(Number(body.discountPercent))
        : undefined;
    }
    if (typeof body.isAvailable === "boolean") {
      patch.isAvailable = body.isAvailable;
    }
    if (typeof body.imageUrl === "string") {
      patch.imageUrl = body.imageUrl.trim() || undefined;
    }
    if (typeof body.badge === "string") {
      patch.badge = body.badge.trim() ? sanitizeText(body.badge) : undefined;
    }
    if (typeof body.bonusLabel === "string") {
      patch.bonusLabel = body.bonusLabel.trim()
        ? sanitizeText(body.bonusLabel)
        : undefined;
    }
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      patch.sortOrder = Math.round(Number(body.sortOrder));
    }

    let gameSlug = "";
    let gameId = "";

    const nextDb = await mutateCatalogOverrides((ov, currentDb) => {
      const existing = currentDb.products.find((p) => p.id === id);
      if (!existing) {
        throw new Error("PRODUCT_NOT_FOUND");
      }
      gameId = existing.gameId;
      gameSlug =
        currentDb.games.find((g) => g.id === existing.gameId)?.slug || "";

      const addedIdx = ov.addedProducts.findIndex((p) => p.id === id);
      if (addedIdx >= 0) {
        ov.addedProducts[addedIdx] = {
          ...ov.addedProducts[addedIdx],
          ...patch,
        };
      }
      ov.updatedProducts[id] = {
        ...(ov.updatedProducts[id] || {}),
        ...patch,
      };
    });

    const updatedRaw = nextDb.products.find((p) => p.id === id);
    const game = nextDb.games.find((g) => g.id === gameId);
    const resolvedProduct =
      updatedRaw && game
        ? resolveGameProducts(resolveGameAssets(game), [updatedRaw])[0]
        : updatedRaw;

    revalidateCatalogPaths(gameSlug);
    return NextResponse.json({
      product: resolvedProduct,
      persistentStorage: isPersistentStorageReady(),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { error: "Lỗi cập nhật sản phẩm." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Không có quyền quản trị." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const gameId = String(body.gameId || "");
    const productCategoryId =
      typeof body.productCategoryId === "string" &&
      body.productCategoryId !== "ALL"
        ? body.productCategoryId
        : undefined;
    const deltaVnd = Math.round(Number(body.deltaVnd));

    if (
      !gameId ||
      !Number.isFinite(deltaVnd) ||
      deltaVnd === 0 ||
      Math.abs(deltaVnd) > 10_000_000
    ) {
      return NextResponse.json(
        { error: "Số tiền điều chỉnh không hợp lệ." },
        { status: 400 }
      );
    }

    let gameSlug = "";
    let updatedCount = 0;

    const nextDb = await mutateCatalogOverrides((ov, currentDb) => {
      const game = currentDb.games.find((g) => g.id === gameId);
      if (!game) {
        throw new Error("GAME_NOT_FOUND");
      }
      gameSlug = game.slug;

      const targets = currentDb.products.filter(
        (p) =>
          p.gameId === gameId &&
          p.priceVnd > 0 &&
          (!productCategoryId || p.productCategoryId === productCategoryId)
      );

      for (const prod of targets) {
        const nextPrice = Math.max(1000, prod.priceVnd + deltaVnd);
        if (nextPrice !== prod.priceVnd) {
          updatedCount += 1;
          const addedIdx = ov.addedProducts.findIndex((p) => p.id === prod.id);
          if (addedIdx >= 0) {
            ov.addedProducts[addedIdx] = {
              ...ov.addedProducts[addedIdx],
              priceVnd: nextPrice,
            };
          }
          ov.updatedProducts[prod.id] = {
            ...(ov.updatedProducts[prod.id] || {}),
            priceVnd: nextPrice,
          };
        }
      }
    });

    const game = nextDb.games.find((g) => g.id === gameId);
    const updatedProducts = game
      ? resolveGameProducts(
          resolveGameAssets(game),
          nextDb.products
            .filter((p) => p.gameId === gameId)
            .sort((a, b) => a.sortOrder - b.sortOrder)
        )
      : [];

    revalidateCatalogPaths(gameSlug);
    return NextResponse.json({
      updatedCount,
      products: updatedProducts,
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
      { error: "Lỗi điều chỉnh giá hàng loạt." },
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
    return NextResponse.json({ error: "Thiếu ID sản phẩm." }, { status: 400 });
  }

  const currentDb = await getLiveDb(true);
  const target = currentDb.products.find((p) => p.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Không tìm thấy sản phẩm." },
      { status: 404 }
    );
  }
  const gameSlug =
    currentDb.games.find((g) => g.id === target.gameId)?.slug || "";

  await mutateCatalogOverrides((ov) => {
    ov.addedProducts = ov.addedProducts.filter((p) => p.id !== id);
    delete ov.updatedProducts[id];
    if (!ov.deletedProductIds.includes(id)) {
      ov.deletedProductIds.push(id);
    }
  });

  revalidateCatalogPaths(gameSlug);
  return NextResponse.json({
    ok: true,
    persistentStorage: isPersistentStorageReady(),
  });
}
