"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Globe,
  MessageCircle,
  Search,
  ShoppingCart,
  X,
  Swords,
} from "lucide-react";
import { useCartStore } from "@/hooks/useCartStore";
import { useAuthStore } from "@/hooks/useAuthStore";
import { localizeGameName, localizeGameSubtitle } from "@/lib/i18n";
import type { Game } from "@/types";

interface HeaderProps {
  games: Game[];
  announcementText?: string;
}

export function Header({ games }: HeaderProps) {
  const pathname = usePathname();
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.quantity, 0)
  );
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);

  const language = useAuthStore((s) => s.language);
  const setLanguage = useAuthStore((s) => s.setLanguage);
  const pushToast = useAuthStore((s) => s.pushToast);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Hydrate persisted language preference safely on client mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("3k-game-lang");
      if (saved === "en" || saved === "vi") {
        setLanguage(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [setLanguage]);

  // Keep <html lang> & document title synced on toggle
  useEffect(() => {
    document.documentElement.lang = language;
    if (pathname === "/") {
      document.title =
        language === "en"
          ? "3KNapGame | Multi-game official top-up store"
          : "3KNapGame | Nền tảng nạp đa tựa game chuyên nghiệp";
    }
  }, [language, pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const id = setTimeout(() => searchInputRef.current?.focus(), 80);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen]);

  const handleToggleLanguage = () => {
    const next = language === "vi" ? "en" : "vi";
    setLanguage(next);
    pushToast({
      title: next === "en" ? "Language: English (EN)" : "Ngôn ngữ: Tiếng Việt (VI)",
      description:
        next === "en"
          ? "All interface text has been switched to English."
          : "Toàn bộ giao diện đã được chuyển sang Tiếng Việt.",
      variant: "info",
    });
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return games.slice(0, 8);
    return games
      .filter((g) => {
        const enName = localizeGameName(g, "en");
        const enSub = localizeGameSubtitle(g, "en");
        return `${g.name} ${enName} ${g.subtitle} ${enSub} ${g.topUpType}`
          .toLowerCase()
          .includes(q);
      })
      .slice(0, 8);
  }, [games, searchQuery]);

  const isCayThue = pathname === "/cay-thue";
  const isEn = language === "en";

  return (
    <>
      {/* Minimalist Slim Header (Price Lookup — No Login) */}
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#0C0D14]/90">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-8">
          {/* Left: Logo + Boosting Nav */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-5">
            <Link href="/" className="group flex shrink-0 items-center gap-2">
              <div className="h-9 w-9 overflow-hidden rounded-xl border border-[#C084FC]/60 bg-[#120D24] shadow-[0_0_16px_-2px_rgba(168,85,247,0.55)] transition-transform duration-200 group-hover:scale-105">
                <img
                  src="/images/brand-hsin-chibi.png"
                  alt="3KNapGame Chibi Hsin"
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="font-tech whitespace-nowrap text-[16px] font-bold tracking-tight text-white sm:text-lg">
                3K<span className="text-[#C084FC]">NapGame</span>
              </span>
            </Link>

            <nav
              className="flex min-w-0 items-center gap-1"
              aria-label={isEn ? "Navigation" : "Điều hướng"}
            >
              <Link
                href="/cay-thue"
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium transition-colors sm:gap-1.5 sm:px-3 sm:text-sm ${
                  isCayThue
                    ? "bg-[#8B5CF6]/20 text-white"
                    : "text-[#D4CEE6] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Swords className="h-3.5 w-3.5 shrink-0 text-[#C084FC]" />
                <span className="sm:hidden">
                  {isEn ? "Boost" : "Cày thuê"}
                </span>
                <span className="hidden sm:inline">
                  {isEn ? "Game boosting" : "Cày thuê game"}
                </span>
              </Link>

              <Link
                href="/#lien-he"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium text-[#D4CEE6] transition-colors hover:bg-white/[0.06] hover:text-white sm:gap-1.5 sm:px-3 sm:text-sm"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#EC4899]" />
                <span className="sm:hidden">
                  {isEn ? "Socials" : "MXH"}
                </span>
                <span className="hidden sm:inline">
                  {isEn ? "Social channels" : "Kênh liên hệ MXH"}
                </span>
              </Link>
            </nav>
          </div>

          {/* Right: Clean Responsive Controls (Search, Globe VI/EN, Cart) */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Search Icon */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="k3-press flex h-9 w-9 items-center justify-center rounded-lg text-[#D4CEE6] hover:bg-white/[0.08] hover:text-white"
              aria-label={isEn ? "Search games" : "Tìm kiếm game"}
              title={isEn ? "Search games" : "Tìm kiếm game"}
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            {/* Globe Language Switcher (VI <-> EN) */}
            <button
              type="button"
              onClick={handleToggleLanguage}
              className={`k3-press font-tech inline-flex h-9 items-center gap-1 rounded-lg border px-2 text-xs font-semibold sm:gap-1.5 sm:px-2.5 ${
                isEn
                  ? "border-[#C084FC]/65 bg-[#8B5CF6]/25 text-white"
                  : "border-white/15 bg-white/[0.05] text-[#E2DCF7] hover:border-[#C084FC]/50 hover:bg-white/[0.1] hover:text-white"
              }`}
              aria-label={
                isEn
                  ? "Switch language to Vietnamese"
                  : "Chuyển ngôn ngữ sang Tiếng Anh"
              }
              title={
                isEn
                  ? "Current: English — Click to switch to Vietnamese (VI)"
                  : "Hiện tại: Tiếng Việt — Bấm để chuyển sang Tiếng Anh (EN)"
              }
            >
              <Globe className="h-[16px] w-[16px] shrink-0 text-[#C084FC]" />
              <span className="tracking-wide">{isEn ? "EN" : "VI"}</span>
            </button>

            {/* Cart Icon */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="k3-press relative flex h-9 w-9 items-center justify-center rounded-lg text-[#D4CEE6] hover:bg-white/[0.08] hover:text-white"
              aria-label={isEn ? "Open cart" : "Mở giỏ hàng"}
              title={isEn ? "Cart" : "Giỏ hàng"}
            >
              <ShoppingCart className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span
                  key={cartCount}
                  className="k3-pop-in absolute top-0.5 right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EC4899] px-1 text-[10px] font-bold text-white"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Smooth Animated Search Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!searchOpen}
        aria-label={isEn ? "Search games" : "Tìm kiếm game"}
        className={`fixed inset-0 z-[80] flex items-start justify-center px-4 pt-16 transition-[opacity,visibility,background-color] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:pt-20 ${
          searchOpen
            ? "pointer-events-auto visible bg-black/75 opacity-100 backdrop-blur-[2px]"
            : "pointer-events-none invisible bg-black/0 opacity-0"
        }`}
        onClick={() => setSearchOpen(false)}
      >
        <div
          className={`k3-glass w-full max-w-xl rounded-2xl p-4 shadow-2xl will-change-transform transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            searchOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "-translate-y-3 scale-[0.96] opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 rounded-xl border border-[#8B5CF6]/35 bg-[#080817] px-3.5 py-2.5">
            <Search className="h-5 w-5 shrink-0 text-[#C084FC]" />
            <input
              ref={searchInputRef}
              type="text"
              tabIndex={searchOpen ? 0 : -1}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn
                  ? "Search games (Wuthering Waves, Genshin, HSR, NIKKE...)"
                  : "Tìm game (Wuthering Waves, Genshin, HSR, NIKKE...)"
              }
              className="w-full bg-transparent text-sm text-white placeholder-[#A5A0B8] focus:outline-none"
            />
            <button
              type="button"
              tabIndex={searchOpen ? 0 : -1}
              onClick={() => setSearchOpen(false)}
              className="k3-press rounded-lg p-1 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
              aria-label={isEn ? "Close search" : "Đóng tìm kiếm"}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto">
            {filteredGames.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#A5A0B8]">
                {isEn
                  ? "No matching games found."
                  : "Không tìm thấy tựa game phù hợp."}
              </p>
            ) : (
              filteredGames.map((g) => (
                <Link
                  key={g.id}
                  href={`/games/${g.slug}`}
                  tabIndex={searchOpen ? 0 : -1}
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  className="k3-press flex items-center gap-3 rounded-xl p-2.5 hover:bg-[#8B5CF6]/15"
                >
                  <img
                    src={g.iconUrl}
                    alt={localizeGameName(g, language)}
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-xl object-cover ring-1 ring-white/15"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-heading truncate text-sm font-semibold text-white">
                      {localizeGameName(g, language)}
                    </p>
                    <p className="truncate text-xs text-[#A5A0B8]">
                      {localizeGameSubtitle(g, language)}
                    </p>
                  </div>
                  <span
                    className={`font-tech rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      g.topUpType === "LOGIN"
                        ? "bg-[#8B5CF6]/20 text-[#C084FC]"
                        : "bg-[#EC4899]/20 text-pink-300"
                    }`}
                  >
                    {g.topUpType}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
