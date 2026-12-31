"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Heart, MessageCircle, Swords, User } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";

export function Header() {
  const pathname = usePathname();
  const language = useAuthStore((s) => s.language);
  const setLanguage = useAuthStore((s) => s.setLanguage);
  const pushToast = useAuthStore((s) => s.pushToast);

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

  useEffect(() => {
    document.documentElement.lang = language;
    if (pathname === "/") {
      document.title =
        language === "en"
          ? "3K | Personal Profile, Game Boosting & Donate"
          : "3K | Giới thiệu cá nhân, Cày thuê game & Donate";
    }
  }, [language, pathname]);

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

  const isEn = language === "en";
  const isHome = pathname === "/";

  const navItems = [
    {
      href: isHome ? "#gioi-thieu" : "/#gioi-thieu",
      labelVi: "Giới thiệu",
      labelEn: "About",
      icon: User,
    },
    {
      href: isHome ? "#lien-he" : "/#lien-he",
      labelVi: "Liên hệ",
      labelEn: "Socials",
      icon: MessageCircle,
    },
    {
      href: isHome ? "#cay-thue" : "/#cay-thue",
      labelVi: "Cày thuê",
      labelEn: "Boosting",
      icon: Swords,
    },
    {
      href: isHome ? "#donate" : "/#donate",
      labelVi: "Donate",
      labelEn: "Donate",
      icon: Heart,
    },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#0C0D14]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Left: Brand 3K + Section Nav */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <div className="h-9 w-9 overflow-hidden rounded-xl border border-[#C084FC]/60 bg-[#120D24] shadow-[0_0_16px_-2px_rgba(168,85,247,0.55)] transition-transform duration-200 group-hover:scale-105">
              <img
                src="/images/brand-hsin-chibi.png"
                alt="3K Chibi Hsin"
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="font-tech whitespace-nowrap text-lg font-bold tracking-tight text-white">
              3K
            </span>
          </Link>

          <nav
            className="flex min-w-0 items-center gap-0.5 sm:gap-1"
            aria-label={isEn ? "Main navigation" : "Điều hướng chính"}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="k3-press inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium text-[#D4CEE6] hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC] sm:px-3 sm:text-sm"
                >
                  <Icon
                    className="h-3.5 w-3.5 shrink-0 text-[#C084FC]"
                    aria-hidden="true"
                  />
                  <span>{isEn ? item.labelEn : item.labelVi}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right: Language Switcher */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={handleToggleLanguage}
            className={`k3-press font-tech inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC] sm:gap-1.5 ${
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
            <Globe
              className="h-[16px] w-[16px] shrink-0 text-[#C084FC]"
              aria-hidden="true"
            />
            <span className="tracking-wide">{isEn ? "EN" : "VI"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
