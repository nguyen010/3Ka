"use client";

import { memo } from "react";
import Link from "next/link";
import { ArrowRight, Flame, KeyRound, Fingerprint } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";
import { localizeGameName, localizeGameShortDesc } from "@/lib/i18n";
import type { Game } from "@/types";

interface GameCardProps {
  game: Game;
  compact?: boolean;
}

export const GameCard = memo(function GameCard({
  game,
  compact = false,
}: GameCardProps) {
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";
  const displayName = localizeGameName(game, language);
  const shortDesc = localizeGameShortDesc(game, language);

  return (
    <Link
      href={`/games/${game.slug}`}
      className="k3-glass k3-glass-hover group relative flex flex-col overflow-hidden rounded-2xl"
    >
      {/* Banner Header */}
      <div
        className={`relative overflow-hidden ${compact ? "h-28" : "h-36"}`}
        style={{
          background: `linear-gradient(135deg, ${game.gradientFrom}, ${game.gradientTo})`,
        }}
      >
        <img
          src={game.bannerUrl}
          alt={displayName}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover opacity-55 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17132F] via-[#17132F]/45 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
          <span
            className={`font-tech inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              game.topUpType === "LOGIN"
                ? "border-[#A855F7]/50 bg-[#1B123A]/90 text-[#F3E8FF]"
                : "border-[#EC4899]/50 bg-[#2C1030]/90 text-pink-100"
            }`}
          >
            {game.topUpType === "LOGIN" ? (
              <KeyRound className="h-3 w-3" />
            ) : (
              <Fingerprint className="h-3 w-3" />
            )}
            {game.topUpType}
          </span>

          {game.isPopular && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-[#2B1F0B]/90 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
              <Flame className="h-3 w-3 text-amber-300" />
              {isEn ? "Popular" : "Nổi bật"}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="relative flex flex-1 flex-col px-4 pt-0 pb-4">
        <div className="-mt-8 mb-3 flex items-end justify-between gap-3">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#A855F7]/60 bg-[#100D25]">
            <img
              src={game.iconUrl}
              alt={displayName}
              loading="lazy"
              decoding="async"
              width={64}
              height={64}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <h3 className="font-heading text-base font-semibold text-white transition-colors group-hover:text-[#C084FC]">
          {displayName}
        </h3>
        <p className="mt-1 line-clamp-2 flex-1 text-xs font-normal leading-relaxed text-[#A5A0B8]">
          {shortDesc}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
          <span className="text-xs font-medium text-[#C084FC]">
            {isEn ? "View prices" : "Xem bảng giá"}
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#8B5CF6]/20 text-[#C084FC] transition-all duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:bg-[#8B5CF6] group-hover:text-white">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
});
