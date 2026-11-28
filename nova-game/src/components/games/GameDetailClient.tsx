"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Info,
  ShieldCheck,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { StickyCartSidebar } from "@/components/cart/StickyCartSidebar";
import { PriceNoticeBanner } from "@/components/common/PriceNoticeBanner";
import { useAuthStore } from "@/hooks/useAuthStore";
import {
  localizeCategoryName,
  localizeGameFullDesc,
  localizeGameName,
  localizeGameNotices,
  localizeServerName,
} from "@/lib/i18n";
import type { GameWithDetails } from "@/types";

interface GameDetailClientProps {
  game: GameWithDetails;
}

export function GameDetailClient({ game }: GameDetailClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  const filteredProducts = useMemo(() => {
    if (activeCategory === "ALL") return game.products;
    return game.products.filter((p) => p.productCategoryId === activeCategory);
  }, [game.products, activeCategory]);

  const localizedName = localizeGameName(game, language);
  const displayName =
    localizedName.includes(`(${game.topUpType}`) ||
    localizedName.includes("LOGIN)")
      ? localizedName
      : `${localizedName} (${game.topUpType})`;

  const notices = localizeGameNotices(game, language);
  const fullDesc = localizeGameFullDesc(game, language);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-white/12 bg-[#101119]/85 px-3 py-1.5 text-xs font-normal text-slate-200"
      >
        <Link href="/" className="transition-colors hover:text-white">
          {isEn ? "Home" : "Trang chủ"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/games" className="transition-colors hover:text-white">
          {isEn ? "Game top-up" : "Nạp game"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#C084FC]">{displayName}</span>
      </nav>

      {/* Sleek Horizontal Game Header Banner with Hot Character Art */}
      <div className="k3-glass relative mb-6 overflow-hidden rounded-2xl border border-white/15">
        <div
          className="relative flex flex-col gap-4 p-4 sm:min-h-[136px] sm:flex-row sm:items-center sm:px-6 sm:py-5"
          style={{
            background: `linear-gradient(105deg, #121122 0%, ${game.gradientFrom} 48%, #0E0E18 100%)`,
          }}
        >
          {/* Full-fit hot character banner on the right half */}
          <img
            src={game.bannerUrl}
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-70 sm:w-[76%] sm:opacity-90"
            style={{
              maskImage:
                "linear-gradient(to left, black 50%, rgba(0,0,0,0.68) 74%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to left, black 50%, rgba(0,0,0,0.68) 74%, transparent 100%)",
            }}
          />
          {/* Left-side readability scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(14,14,24,0.92) 0%, rgba(14,14,24,0.72) 40%, rgba(14,14,24,0.12) 72%, rgba(14,14,24,0.22) 100%)",
            }}
          />

          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#A855F7]/65 bg-[#0E0B22] shadow-lg sm:h-20 sm:w-20">
            <img
              src={game.iconUrl}
              alt={displayName}
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="relative flex-1">
            <h1 className="font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
              {displayName}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 px-2.5 py-0.5 text-xs font-medium text-[#E9D5FF]">
                <ShieldCheck className="h-3 w-3 text-[#C084FC]" />
                {isEn ? "Official reseller" : "Đại lý chính thức"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/15 px-2.5 py-0.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                {isEn ? "Safe · Receipt available" : "An toàn · Có cấp bill"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#EC4899]/35 bg-[#EC4899]/15 px-2.5 py-0.5 text-xs font-medium text-pink-200">
                <Zap className="h-3 w-3 text-[#FBBF24]" />
                {game.topUpType === "UID"
                  ? isEn
                    ? "Instant 1s UID top-up"
                    : "Nạp UID tốc độ 1 giây"
                  : isEn
                    ? "Fast processing"
                    : "Xử lý nhanh chóng"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Compact Product Selection Box */}
        <div className="space-y-5 lg:col-span-8 xl:col-span-9">
          <div className="k3-glass rounded-2xl p-4 sm:p-6">
            {/* Section Title */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <h2 className="font-heading flex items-center gap-2.5 text-base font-semibold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
                {isEn ? "Select top-up pack" : "Chọn gói nạp"}
              </h2>
              <span className="text-xs font-normal text-[#A5A0B8]">
                {isEn
                  ? "Tap any pack to add to cart"
                  : "Bấm trực tiếp vào gói để thêm vào giỏ"}
              </span>
            </div>

            {/* Prominent Price Disclaimer Notice */}
            <PriceNoticeBanner compact className="mb-4" />

            {/* Compact Notices inside Chọn gói nạp */}
            {notices.length > 0 && (
              <div className="mb-5 rounded-xl border border-white/10 bg-[#0E0B22]/90 p-3.5 text-xs font-normal leading-relaxed text-[#D8D2EC]">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C084FC]" />
                  <div className="space-y-1">
                    {notices.map((n, idx) => (
                      <p key={idx}>{n}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Category Tabs (only if > 1 category) */}
            {game.productCategories.length > 1 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory("ALL")}
                  className={`k3-press rounded-xl border px-3 py-1.5 text-xs font-medium sm:px-3.5 ${
                    activeCategory === "ALL"
                      ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.6)]"
                      : "border-white/10 bg-[#100D25] text-[#A5A0B8] hover:border-white/25 hover:text-white"
                  }`}
                >
                  {isEn ? "All" : "Tất cả"} ({game.products.length})
                </button>
                {game.productCategories.map((cat) => {
                  const count = game.products.filter(
                    (p) => p.productCategoryId === cat.id
                  ).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`k3-press rounded-xl border px-3 py-1.5 text-xs font-medium sm:px-3.5 ${
                        activeCategory === cat.id
                          ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.6)]"
                          : "border-white/10 bg-[#100D25] text-[#A5A0B8] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {localizeCategoryName(cat.name, language)} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Compact 5-column Product Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} game={game} product={product} />
              ))}
            </div>
          </div>

          {/* Description Card */}
          <div className="k3-glass rounded-2xl p-5">
            <h3 className="font-heading flex items-center gap-2.5 text-sm font-semibold text-white sm:text-base">
              <span className="h-4 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
              {isEn ? "Service description" : "Mô tả dịch vụ"}
            </h3>
            <p className="mt-2.5 text-xs font-normal leading-relaxed text-[#A5A0B8] sm:text-sm">
              {fullDesc}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#C084FC]">
                {isEn ? "Supported servers:" : "Máy chủ hỗ trợ:"}
              </span>
              {game.servers.map((srv) => (
                <span
                  key={srv}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-normal text-white"
                >
                  {localizeServerName(srv, language)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Sticky Order Summary Cart */}
        <div className="hidden lg:col-span-4 lg:block xl:col-span-3">
          <StickyCartSidebar />
        </div>
      </div>
    </div>
  );
}
