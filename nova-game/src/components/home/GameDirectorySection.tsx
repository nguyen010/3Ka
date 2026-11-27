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
      <span className="mt-2 line-clamp-2 text-xs font-semibold leading-snug text-[#E2DCF7] transition-colors group-hover:text-white sm:mt-2.5 sm:text-[13px]">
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
        <h2 className="text-2xl font-extrabold tracking-wider text-white uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-3xl">
          {isEn ? "GAME TOP-UP" : "NẠP GAME"}
        </h2>
        <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#EC4899]" />
      </div>

      <div className="space-y-10 sm:space-y-12">
        {/* BLOCK 1: LOGIN TOP-UP */}
        <div>
          <div className="mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <h3 className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold tracking-wide text-white uppercase sm:gap-2 sm:text-lg">
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
              <span>
                {isEn
                  ? "HOTTEST & MOST POPULAR TOP-UP GAMES"
                  : "CÁC TỰA GAME HOT - ĐƯỢC SĂN ĐÓN - NẠP NHIỀU NHẤT"}
              </span>
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
            </h3>
            <p className="mt-1 flex items-start gap-1.5 text-[11px] font-bold tracking-wide text-amber-200 uppercase sm:items-center sm:text-[13px]">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:mt-0" />
              <span>
                {isEn
                  ? `LOGIN TOP-UP CHEAPER THAN UID · PROCESSED VIA OFFICIAL CHANNELS (${loginGames.length} GAMES)`
                  : `NẠP LOGIN RẺ HƠN UID - XỬ LÝ QUA NHÀ PHÁT HÀNH CHÍNH THỨC (${loginGames.length} TỰA GAME)`}
              </span>
              <Sparkles className="mt-0.5 hidden h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:inline" />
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
            <h3 className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold tracking-wide text-white uppercase sm:gap-2 sm:text-lg">
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
              <span>
                {isEn
                  ? "INSTANT UID TOP-UP GAMES"
                  : "CÁC TỰA GAME HOT - ĐƯỢC SĂN ĐÓN - NẠP NHIỀU NHẤT"}
              </span>
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
            </h3>
            <p className="mt-1 flex items-start gap-1.5 text-[11px] font-bold tracking-wide text-pink-300 uppercase sm:items-center sm:text-[13px]">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:mt-0" />
              <span>
                {isEn
                  ? `INSTANT 1S UID TOP-UP · PROCESSED VIA OFFICIAL CHANNELS (${uidGames.length} GAMES)`
                  : `NẠP UID TỐC ĐỘ 1S - XỬ LÝ QUA NHÀ PHÁT HÀNH CHÍNH THỨC (${uidGames.length} TỰA GAME)`}
              </span>
              <Sparkles className="mt-0.5 hidden h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:inline" />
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
