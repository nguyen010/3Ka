import fs from "fs";
import path from "path";
import type { Game, Product } from "@/types";
import { withBasePath } from "@/lib/asset";

const GAMES_PUBLIC_DIR = path.join(process.cwd(), "public", "images", "games");
const RASTER_EXTS = [".png", ".jpg", ".jpeg", ".webp"];

function isUploadedOrExternalUrl(url?: string): boolean {
  return Boolean(url && (/^https?:\/\//i.test(url) || url.startsWith("/uploads/")));
}

/**
 * Automatically resolves custom images dropped by the owner into:
 *   public/images/games/<slug>/
 */
export function resolveGameAssets(game: Game): Game {
  const keepCustomIcon = isUploadedOrExternalUrl(game.iconUrl);
  const keepCustomBanner = isUploadedOrExternalUrl(game.bannerUrl);
  const dir = path.join(GAMES_PUBLIC_DIR, game.slug);
  if (!fs.existsSync(dir) || (keepCustomIcon && keepCustomBanner)) {
    return {
      ...game,
      iconUrl: keepCustomIcon ? game.iconUrl : withBasePath(game.iconUrl),
      bannerUrl: keepCustomBanner ? game.bannerUrl : withBasePath(game.bannerUrl),
    };
  }

  let files: string[] = [];
  try {
    files = fs.readdirSync(dir);
  } catch {
    return {
      ...game,
      iconUrl: keepCustomIcon ? game.iconUrl : withBasePath(game.iconUrl),
      bannerUrl: keepCustomBanner ? game.bannerUrl : withBasePath(game.bannerUrl),
    };
  }

  const lowerMap = new Map<string, string>();
  for (const f of files) {
    lowerMap.set(f.toLowerCase(), f);
  }

  let resolvedIcon = game.iconUrl;
  let foundCustomIcon = keepCustomIcon;

  if (!keepCustomIcon) {
    for (const ext of RASTER_EXTS) {
      const hit = lowerMap.get(`icon${ext}`);
      if (hit) {
        resolvedIcon = `/images/games/${game.slug}/${hit}`;
        foundCustomIcon = true;
        break;
      }
    }

    if (!foundCustomIcon) {
      const anyRaster = files.find((f) => {
        const lower = f.toLowerCase();
        if (lower.startsWith("banner")) return false;
        return RASTER_EXTS.some((ext) => lower.endsWith(ext));
      });
      if (anyRaster) {
        resolvedIcon = `/images/games/${game.slug}/${anyRaster}`;
        foundCustomIcon = true;
      }
    }

    if (!foundCustomIcon && lowerMap.has("icon.svg")) {
      resolvedIcon = `/images/games/${game.slug}/${lowerMap.get("icon.svg")}`;
    }
  }

  let resolvedBanner = game.bannerUrl;
  if (!keepCustomBanner) {
    for (const ext of RASTER_EXTS) {
      const hit = lowerMap.get(`banner${ext}`);
      if (hit) {
        resolvedBanner = `/images/games/${game.slug}/${hit}`;
        break;
      }
    }
  }

  return {
    ...game,
    iconUrl: keepCustomIcon ? resolvedIcon : withBasePath(resolvedIcon),
    bannerUrl: keepCustomBanner ? resolvedBanner : withBasePath(resolvedBanner),
  };
}

/**
 * Automatically resolves custom pack images dropped into:
 *   public/images/games/<slug>/packs/
 * Supports matching by SKU (e.g. GI-WELKIN.png) or configured pack path.
 */
export function resolveGameProducts(game: Game, products: Product[]): Product[] {
  const packsDir = path.join(GAMES_PUBLIC_DIR, game.slug, "packs");
  let packFiles: string[] = [];
  if (fs.existsSync(packsDir)) {
    try {
      packFiles = fs.readdirSync(packsDir);
    } catch {
      packFiles = [];
    }
  }

  const lowerPackMap = new Map<string, string>();
  for (const f of packFiles) {
    lowerPackMap.set(f.toLowerCase(), f);
  }

  const firstPackImage = packFiles.find((f) =>
    RASTER_EXTS.some((ext) => f.toLowerCase().endsWith(ext))
  );

  return products.map((p) => {
    // 1. Respect explicit uploaded or external custom image URLs first (Admin edits)
    if (isUploadedOrExternalUrl(p.imageUrl)) {
      return { ...p };
    }

    // 2. Direct override by SKU filename in packs/ (e.g. GI-WELKIN.png)
    const skuKey = p.sku.toLowerCase();
    for (const ext of RASTER_EXTS) {
      const hit = lowerPackMap.get(`${skuKey}${ext}`);
      if (hit) {
        return {
          ...p,
          imageUrl: withBasePath(`/images/games/${game.slug}/packs/${hit}`),
        };
      }
    }

    // 3. Keep configured imageUrl if present
    if (p.imageUrl) {
      return { ...p, imageUrl: withBasePath(p.imageUrl) };
    }

    // 4. Fallback to first pack image in game's packs/ folder, or game icon
    if (firstPackImage) {
      return {
        ...p,
        imageUrl: withBasePath(`/images/games/${game.slug}/packs/${firstPackImage}`),
      };
    }

    return { ...p, imageUrl: withBasePath(game.iconUrl) };
  });
}
