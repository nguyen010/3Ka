import { Suspense } from "react";
import type { Metadata } from "next";
import { getLiveDb, getResolvedGames } from "@/lib/database/store";
import { GameCatalogClient } from "@/components/games/GameCatalogClient";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: "Danh Sách Game Nạp Chính Hãng",
  description:
    "Tìm kiếm và chọn tựa game nạp LOGIN hoặc UID tại 3KNapGame: Wuthering Waves, Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, PGR, NIKKE...",
};

export default async function GamesCatalogPage() {
  const db = await getLiveDb();
  const activeGames = getResolvedGames(db)
    .filter((g) => g.isActive)
    .map((g) => {
      const gameProducts = db.products.filter((p) => p.gameId === g.id);
      const pricedProducts = gameProducts.filter((p) => p.priceVnd > 0);
      const minPriceVnd =
        pricedProducts.length > 0
          ? Math.min(...pricedProducts.map((p) => p.priceVnd))
          : 0;
      return {
        ...g,
        minPriceVnd,
        productCount: gameProducts.length,
      };
    });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#A5A0B8]">
          Đang tải danh sách tựa game...
        </div>
      }
    >
      <GameCatalogClient
        games={activeGames}
        categories={db.gameCategories.filter((c) => c.isActive)}
      />
    </Suspense>
  );
}
