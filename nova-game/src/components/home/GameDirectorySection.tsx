"use client";

import Link from "next/link";
import { Flame, Sparkles } from "lucide-react";
import type { Game } from "@/types";
import { useAuthStore } from "@/hooks/useAuthStore";
import { localizeGameName } from "@/lib/i18n";

interface GameDirectorySectionProps {
  loginGames: Game[];
  uidGames: Game[];
}

function GameIconTile({ game, lang }: { game: Game; lang: "vi" | "en" }) {
  const displayName = localizeGameName(game, lang);
  return (
    <Link
      href={`/games/${game.slug}`}
      className="k3-card-perf group flex flex-col items-center rounded-2xl p-2 text-center transition-[transform,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[#8B5CF6]/12 sm:p-2.5"
    >
      <div className="relative h-[72px] w-[72px] overflow-hidden rounded-2xl border-2 border-[#8B5CF6]/35 bg-[#0D0A20] shadow-[0_6px_18px_-6px_rgba(8,8,23,0.9)] transition-colors duration-150 group-hover:border-[#C084FC] sm:h-[82px] sm:w-[82px]">
        <img
          src={game.iconUrl}
          alt={displayName}
          width={82}
          height={82}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>
      <span className="mt-2 line-clamp-2 text-xs font-medium leading-snug text-[#E2DCF7] transition-colors group-hover:text-white sm:mt-2.5 sm:text-[13px]">
        {displayName}
      </span>
    </Link>
  );
}

export function GameDirectorySection({
  loginGames,
  uidGames,
}: GameDirectorySectionProps) {
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  return (
    <section
      id="nap-game"
      className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
    >
      {/* Main Section Title */}
      <div className="mb-8 text-center sm:mb-10">
        <h2 className="font-tech text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-3xl">
          {isEn ? "Game top-up" : "Nạp game"}
        </h2>
        <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#EC4899]" />
      </div>

      <div className="space-y-10 sm:space-y-12">
        {/* BLOCK 1: LOGIN TOP-UP */}
        <div>
          <div className="mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <h3 className="font-heading flex flex-wrap items-center gap-1.5 text-base font-semibold text-white sm:gap-2 sm:text-xl">
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
              <span>
                {isEn
                  ? "Most popular top-up games"
                  : "Các tựa game hot được săn đón nhiều nhất"}
              </span>
            </h3>
            <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-amber-200/95 sm:items-center sm:text-sm">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:mt-0" />
              <span>
                {isEn
                  ? `LOGIN top-up at better rates than UID — processed via official channels (${loginGames.length} games)`
                  : `Nạp LOGIN tiết kiệm hơn UID — xử lý qua nhà phát hành chính thức (${loginGames.length} tựa game)`}
              </span>
            </p>
          </div>

          <div className="k3-glass rounded-3xl p-3.5 sm:p-6">
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-5 md:grid-cols-4 lg:grid-cols-7">
              {loginGames.map((game) => (
                <GameIconTile key={game.id} game={game} lang={language} />
              ))}
            </div>
          </div>
        </div>

        {/* BLOCK 2: UID TOP-UP */}
        <div>
          <div className="mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <h3 className="font-heading flex flex-wrap items-center gap-1.5 text-base font-semibold text-white sm:gap-2 sm:text-xl">
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
              <span>
                {isEn
                  ? "Instant UID top-up games"
                  : "Các tựa game nạp UID siêu tốc"}
              </span>
            </h3>
            <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-pink-200/95 sm:items-center sm:text-sm">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:mt-0" />
              <span>
                {isEn
                  ? `Instant 1s UID top-up — processed via official channels (${uidGames.length} games)`
                  : `Nạp UID tốc độ 1 giây — xử lý qua nhà phát hành chính thức (${uidGames.length} tựa game)`}
              </span>
            </p>
          </div>

          <div className="k3-glass rounded-3xl border-[#EC4899]/25 p-3.5 sm:p-6">
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-5 md:grid-cols-4 lg:grid-cols-7">
              {uidGames.map((game) => (
                <GameIconTile key={game.id} game={game} lang={language} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
