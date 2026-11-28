"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  KeyRound,
  Fingerprint,
  Sparkles,
  Flame,
  Clock,
} from "lucide-react";
import { GameCard } from "@/components/games/GameCard";
import { formatVnd } from "@/lib/format";
import { useAuthStore } from "@/hooks/useAuthStore";
import {
  localizeCategoryName,
  localizeGameName,
  localizeGameShortDesc,
  localizeGameSubtitle,
} from "@/lib/i18n";
import type { Game, GameCategory } from "@/types";

interface CatalogGame extends Game {
  minPriceVnd: number;
  productCount: number;
}

interface GameCatalogClientProps {
  games: CatalogGame[];
  categories: GameCategory[];
}

export function GameCatalogClient({
  games,
  categories,
}: GameCatalogClientProps) {
  const searchParams = useSearchParams();
  const initialType = (searchParams.get("type") || "ALL").toUpperCase();
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "LOGIN" | "UID">(
    initialType === "LOGIN" || initialType === "UID" ? initialType : "ALL"
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<
    "popular" | "price_asc" | "price_desc" | "featured" | "recent"
  >("popular");

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = games.filter((g) => {
      if (typeFilter !== "ALL" && g.topUpType !== typeFilter) return false;
      if (categoryFilter !== "ALL" && g.categoryId !== categoryFilter)
        return false;
      if (q) {
        const hay = `${g.name} ${localizeGameName(g, "en")} ${g.subtitle} ${localizeGameSubtitle(g, "en")} ${g.shortDescription} ${localizeGameShortDesc(g, "en")} ${g.topUpType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sortBy) {
      case "price_asc":
        return [...list].sort((a, b) => a.minPriceVnd - b.minPriceVnd);
      case "price_desc":
        return [...list].sort((a, b) => b.minPriceVnd - a.minPriceVnd);
      case "featured":
        return [...list].sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) ||
            b.salesCount - a.salesCount
        );
      case "recent":
        return [...list].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "popular":
      default:
        return [...list].sort((a, b) => b.salesCount - a.salesCount);
    }
  }, [games, query, typeFilter, categoryFilter, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header Banner */}
      <div
        className="k3-glass relative mb-8 overflow-hidden rounded-3xl p-5 sm:p-8"
        style={{
          backgroundImage:
            "radial-gradient(300px circle at 95% 10%, rgba(139,92,246,0.18), transparent 70%), linear-gradient(155deg, rgba(25,20,52,0.95), rgba(16,13,37,0.98))",
        }}
      >
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
          <div>
            <span className="font-tech inline-flex items-center gap-1.5 text-xs font-medium text-[#C084FC]">
              <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" />
              {isEn ? "3KNapGame catalog" : "Danh mục 3KNapGame"}
            </span>
            <h1 className="font-heading mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {isEn
                ? "Official game top-up catalog"
                : "Kho tựa game nạp chính hãng"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm font-normal leading-relaxed text-[#A5A0B8]">
              {isEn
                ? "Pick your favorite game to view detailed pack prices, add packs to your cart, and contact 3K directly."
                : "Chọn tựa game yêu thích để xem bảng giá chi tiết theo từng mốc, thêm nhiều gói vào giỏ hàng và liên hệ 3K nhanh chóng."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="font-tech inline-flex items-center gap-1.5 rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 px-3.5 py-1.5 font-medium text-[#E9D5FF]">
              <Flame className="h-3.5 w-3.5 text-[#FBBF24]" />
              {games.length} {isEn ? "games" : "tựa game"}
            </span>
            <span className="font-tech inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 font-medium text-[#A5A0B8]">
              <Clock className="h-3.5 w-3.5 text-[#22C55E]" />
              {isEn ? "From " : "Giá từ "}
              {formatVnd(Math.min(...games.map((g) => g.minPriceVnd)))}
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="relative mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C084FC]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? "Search game name (Wuthering Waves, Genshin, HSR, PGR...)"
                  : "Tìm tên game (Wuthering Waves, Genshin, HSR, PGR...)"
              }
              className="w-full rounded-xl border border-white/12 bg-[#080817]/80 py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
            />
          </div>

          {/* Type Filter Buttons */}
          <div className="flex items-center gap-1.5 md:col-span-4">
            {(["ALL", "LOGIN", "UID"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                  typeFilter === t
                    ? "border-[#A855F7] bg-[#8B5CF6]/25 text-white shadow-[0_0_16px_rgba(139,92,246,0.3)]"
                    : "border-white/10 bg-[#080817]/60 text-[#A5A0B8] hover:text-white"
                }`}
              >
                {t === "LOGIN" && <KeyRound className="h-3.5 w-3.5" />}
                {t === "UID" && <Fingerprint className="h-3.5 w-3.5" />}
                {t === "ALL" ? (isEn ? "All" : "Tất cả") : t}
              </button>
            ))}
          </div>

          {/* Sort Select */}
          <div className="relative md:col-span-3">
            <SlidersHorizontal className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#A5A0B8]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label={isEn ? "Sort games" : "Sắp xếp game"}
              className="w-full appearance-none rounded-xl border border-white/12 bg-[#080817]/80 py-2.5 pr-4 pl-9 text-xs font-medium text-white focus:border-[#A855F7] focus:outline-none"
            >
              <option value="popular">
                {isEn ? "Most popular" : "Phổ biến nhất"}
              </option>
              <option value="featured">
                {isEn ? "Featured" : "Nổi bật"}
              </option>
              <option value="price_asc">
                {isEn
                  ? "Starting price: Low to high"
                  : "Giá khởi điểm: Thấp đến cao"}
              </option>
              <option value="price_desc">
                {isEn
                  ? "Starting price: High to low"
                  : "Giá khởi điểm: Cao đến thấp"}
              </option>
              <option value="recent">
                {isEn ? "Recently added" : "Mới thêm gần đây"}
              </option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        {categories.length > 0 && (
          <div className="relative mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoryFilter("ALL")}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                categoryFilter === "ALL"
                  ? "bg-[#8B5CF6] text-white"
                  : "bg-white/5 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
              }`}
            >
              {isEn ? "All categories" : "Mọi danh mục"}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  categoryFilter === cat.id
                    ? "bg-[#8B5CF6] text-white"
                    : "bg-white/5 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
                }`}
              >
                {localizeCategoryName(cat.name, language)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results Grid */}
      {filteredGames.length === 0 ? (
        <div className="k3-glass rounded-3xl p-12 text-center">
          <p className="font-heading text-lg font-semibold text-white">
            {isEn
              ? "No games match your filters"
              : "Không tìm thấy tựa game nào khớp bộ lọc"}
          </p>
          <p className="mt-2 text-sm font-normal text-[#A5A0B8]">
            {isEn
              ? 'Try clearing your search keyword or switching back to "All" to view the full catalog.'
              : 'Thử xóa từ khóa hoặc chuyển về "Tất cả" để xem toàn bộ danh sách game.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTypeFilter("ALL");
              setCategoryFilter("ALL");
            }}
            className="k3-btn-primary mt-5 rounded-xl px-5 py-2.5 text-xs font-semibold"
          >
            {isEn ? "Reset filters" : "Đặt lại bộ lọc"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
