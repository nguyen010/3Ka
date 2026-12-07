"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Swords,
  ZoomIn,
  X,
} from "lucide-react";
import { CONTACT_3K } from "@/config/contact";
import { BrandAppLogo } from "@/components/common/BrandAppLogo";
import { useAuthStore } from "@/hooks/useAuthStore";
import { withBasePath } from "@/lib/asset";

interface CayThueClientProps {
  facebookUrl: string;
  discordUrl: string;
}

type BoostingGameKey = "ALL" | "genshin" | "hsr" | "wuwa";

interface BoostingSheet {
  key: Exclude<BoostingGameKey, "ALL">;
  name: string;
  badgeVi: string;
  badgeEn: string;
  summaryVi: string;
  summaryEn: string;
  iconUrl: string;
  imageUrl: string;
  accentBorder: string;
  accentBadge: string;
  orientation: "portrait" | "landscape";
}

const BOOSTING_SHEETS: BoostingSheet[] = [
  {
    key: "genshin",
    name: "Genshin Impact",
    badgeVi: "Chạy map · Thần Đồng · La Hoàn",
    badgeEn: "Map 100% · Oculi · Spiral Abyss",
    summaryVi: "Nhiệm vụ Ma Thần/Sự kiện, chạy map các vùng, nhặt Thần Đồng, La Hoàn & Nhà Hát.",
    summaryEn: "Archon quests, events, regional map 100%, Oculi collection, Spiral Abyss & Theater.",
    iconUrl: "/images/games/genshin-impact/icon.jpg",
    imageUrl: "/images/caythue-genshin.webp",
    accentBorder: "border-sky-400/35 hover:border-sky-400/75",
    accentBadge: "border-sky-400/35 bg-sky-500/15 text-sky-200",
    orientation: "portrait",
  },
  {
    key: "hsr",
    name: "Honkai: Star Rail",
    badgeVi: "Daily · Endgame · Chạy map",
    badgeEn: "Daily · Endgame · Full map",
    summaryVi: "Xả nhựa + Daily, Vũ Trụ Mô Phỏng/Sai Phân, Kể Chuyện/Ảo Ảnh/Sảnh Đường, chạy map & build char.",
    summaryEn: "Trailblaze Power + Daily, Simulated/Divergent Universe, Endgame modes, full maps & builds.",
    iconUrl: "/images/games/honkai-star-rail/icon.png",
    imageUrl: "/images/caythue-hsr.webp",
    accentBorder: "border-pink-400/35 hover:border-pink-400/75",
    accentBadge: "border-pink-400/35 bg-pink-500/15 text-pink-200",
    orientation: "portrait",
  },
  {
    key: "wuwa",
    name: "Wuthering Waves",
    badgeVi: "Chạy map 1–3 · Daily · Quest",
    badgeEn: "Maps 1–3 · Daily · Quests",
    summaryVi: "Chạy map 100% toàn bộ khu vực Huanglong, Rinascita, Lahai-Roi, Daily, Quest & nhặt Sonance Casket.",
    summaryEn: "100% exploration across all regions, Daily maintenance, Main/Companion quests & Sonance Caskets.",
    iconUrl: "/images/games/wuthering-waves/icon.jpg",
    imageUrl: "/images/caythue.jpg",
    accentBorder: "border-[#A855F7]/35 hover:border-[#C084FC]/75",
    accentBadge: "border-[#A855F7]/40 bg-[#8B5CF6]/18 text-[#E9D5FF]",
    orientation: "landscape",
  },
];

const SERVICES_VI = [
  {
    title: "Chạy map 100% & khám phá thế giới",
    desc: "Thu thập rương, Sonance Casket / Thần Đồng, điểm dịch chuyển cho Genshin Impact, Honkai: Star Rail & Wuthering Waves.",
  },
  {
    title: "Cày sự kiện & nhiệm vụ cốt truyện",
    desc: "Hoàn thành nhanh các sự kiện giới hạn thời gian và nhiệm vụ chính/phụ để bạn không bỏ lỡ tài nguyên nào.",
  },
  {
    title: "Chăm acc & đẩy tiến độ hàng ngày",
    desc: "Xả nhựa/Waveplate, làm nhiệm vụ ngày, vượt La Hoàn / Sảnh Đường / Vũ Trụ Mô Phỏng thủ công 100%.",
  },
];

const SERVICES_EN = [
  {
    title: "100% map exploration & collectibles",
    desc: "Chests, Oculi / Sonance Caskets & waypoints for Genshin Impact, Honkai: Star Rail & Wuthering Waves.",
  },
  {
    title: "Limited events & story quests",
    desc: "Fast completion of time-limited events and story chapters so you never miss any pulls or rewards.",
  },
  {
    title: "Daily maintenance & endgame clears",
    desc: "Resin/Trailblaze Power/Waveplate spending, daily tasks, Spiral Abyss / MoC / Simulated Universe 100% by hand.",
  },
];

export function CayThueClient({ facebookUrl, discordUrl }: CayThueClientProps) {
  const [activeGame, setActiveGame] = useState<BoostingGameKey>("ALL");
  const [zoomedSheet, setZoomedSheet] = useState<BoostingSheet | null>(null);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";
  const services = isEn ? SERVICES_EN : SERVICES_VI;

  useEffect(() => {
    if (!zoomedSheet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomedSheet(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [zoomedSheet]);

  const genshinSheet = BOOSTING_SHEETS[0];
  const hsrSheet = BOOSTING_SHEETS[1];
  const wuwaSheet = BOOSTING_SHEETS[2];

  const showGenshin = activeGame === "ALL" || activeGame === "genshin";
  const showHsr = activeGame === "ALL" || activeGame === "hsr";
  const showWuwa = activeGame === "ALL" || activeGame === "wuwa";

  const renderSheetCard = (sheet: BoostingSheet, singleFocus = false) => (
    <div
      key={sheet.key}
      className={`k3-item-in flex flex-col overflow-hidden rounded-2xl border bg-[#100D25]/90 p-3.5 transition-all duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-4 ${sheet.accentBorder} ${
        singleFocus && sheet.orientation === "portrait" ? "mx-auto w-full max-w-2xl" : ""
      }`}
    >
      {/* Game Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src={withBasePath(sheet.iconUrl)}
            alt={sheet.name}
            width={40}
            height={40}
            decoding="async"
            className="h-10 w-10 shrink-0 rounded-xl border border-white/15 object-cover shadow-md"
          />
          <div className="min-w-0">
            <h3 className="font-heading truncate text-base font-semibold text-white">
              {sheet.name}
            </h3>
            <span
              className={`mt-0.5 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${sheet.accentBadge}`}
            >
              {isEn ? sheet.badgeEn : sheet.badgeVi}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setZoomedSheet(sheet)}
          className="k3-press inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-[#E2DCF7] hover:bg-[#8B5CF6] hover:text-white"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          {isEn ? "Enlarge" : "Xem phóng to"}
        </button>
      </div>

      <p className="mb-3 text-xs font-normal leading-relaxed text-[#A5A0B8]">
        {isEn ? sheet.summaryEn : sheet.summaryVi}
      </p>

      {/* Price Sheet Image */}
      <button
        type="button"
        onClick={() => setZoomedSheet(sheet)}
        className="group relative block w-full overflow-hidden rounded-xl border border-white/12 bg-[#0A081A] focus:outline-none focus:ring-2 focus:ring-[#A855F7]"
        title={isEn ? `Zoom ${sheet.name} price sheet` : `Phóng to bảng giá ${sheet.name}`}
      >
        <img
          src={withBasePath(sheet.imageUrl)}
          alt={
            isEn
              ? `${sheet.name} Boosting Price Sheet - 3KNapGame`
              : `Bảng giá cày thuê ${sheet.name} - 3KNapGame`
          }
          loading="lazy"
          decoding="async"
          className="h-auto w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]"
        />
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-lg bg-[#080817]/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-colors group-hover:bg-[#8B5CF6]">
          <ZoomIn className="h-3.5 w-3.5" />
          {isEn ? "Tap to zoom" : "Bấm để phóng to"}
        </span>
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-5">
        <Link
          href="/"
          className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#101119]/85 px-3.5 py-2 text-xs font-medium text-slate-100 hover:border-[#C084FC]/60 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isEn ? "Back to home" : "Quay lại trang chủ"}
        </Link>
      </div>

      <div className="k3-glass rounded-3xl p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <span className="font-tech inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/40 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-medium text-[#C084FC]">
              <Swords className="h-3.5 w-3.5" />
              {isEn ? "Service by 3K" : "Dịch vụ bởi 3K"}
            </span>
            <h1 className="font-heading mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {isEn
                ? "Game boosting – Map exploration & events"
                : "Cày thuê game – Chạy map & sự kiện"}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-normal leading-relaxed text-[#A5A0B8]">
              {isEn
                ? "100% hand-played with zero third-party tools. Detailed price sheets for Genshin Impact, Honkai: Star Rail & Wuthering Waves."
                : "Cày tay 100%, không dùng phần mềm thứ ba. Bảng giá chi tiết riêng từng tựa game: Genshin Impact, Honkai: Star Rail và Wuthering Waves."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-2.5">
            <a
              href={CONTACT_3K.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="k3-press inline-flex items-center gap-2 rounded-xl border border-[#0068FF]/50 bg-[#0068FF]/18 px-3.5 py-2.5 text-xs font-semibold text-white hover:border-[#0068FF] hover:bg-[#0068FF]/30 sm:px-4"
            >
              <BrandAppLogo brand="ZALO" size={20} />
              <span>Zalo: {CONTACT_3K.zaloPhone}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="k3-press inline-flex items-center gap-2 rounded-xl border border-[#1877F2]/45 bg-[#1877F2]/15 px-3.5 py-2.5 text-xs font-medium text-white hover:border-[#1877F2] hover:bg-[#1877F2]/28 sm:px-4"
            >
              <BrandAppLogo brand="FACEBOOK" size={20} />
              <span>Facebook 3K</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={CONTACT_3K.facebookPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="k3-press inline-flex items-center gap-2 rounded-xl border border-[#0084FF]/45 bg-[#0084FF]/15 px-3.5 py-2.5 text-xs font-medium text-white hover:border-[#0084FF] hover:bg-[#0084FF]/28 sm:px-4"
            >
              <BrandAppLogo brand="FACEBOOK_PAGE" size={20} />
              <span>Page 3K</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={CONTACT_3K.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="k3-press inline-flex items-center gap-2 rounded-xl border border-[#E1306C]/45 bg-[#E1306C]/15 px-3.5 py-2.5 text-xs font-medium text-white hover:border-[#E1306C] hover:bg-[#E1306C]/28 sm:px-4"
            >
              <BrandAppLogo brand="INSTAGRAM" size={20} />
              <span>Instagram</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="k3-press inline-flex items-center gap-2 rounded-xl border border-[#5865F2]/45 bg-[#5865F2]/15 px-3.5 py-2.5 text-xs font-medium text-white hover:border-[#5865F2] hover:bg-[#5865F2]/28 sm:px-4"
            >
              <BrandAppLogo brand="DISCORD" size={20} />
              <span>Discord Server</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={CONTACT_3K.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="k3-press inline-flex items-center gap-2 rounded-xl border border-[#FF0050]/45 bg-[#FF0050]/14 px-3.5 py-2.5 text-xs font-medium text-white hover:border-[#FF0050] hover:bg-[#FF0050]/25 sm:px-4"
            >
              <BrandAppLogo brand="TIKTOK" size={20} />
              <span>TikTok: {CONTACT_3K.tiktokUid}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
          </div>
        </div>

        {/* Service Highlights */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {services.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/10 bg-[#100D25] p-4"
            >
              <p className="font-heading flex items-center gap-2 text-sm font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                {item.title}
              </p>
              <p className="mt-1.5 text-xs font-normal leading-relaxed text-[#A5A0B8]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Game Filter Tabs + Separated Price Sheets */}
        <div className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading flex items-center gap-2.5 text-base font-semibold text-white sm:text-lg">
              <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
              {isEn
                ? "Boosting price sheets by game"
                : "Bảng giá cày thuê theo từng tựa game"}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveGame("ALL")}
                className={`k3-press rounded-xl border px-3 py-1.5 text-xs font-medium sm:px-3.5 ${
                  activeGame === "ALL"
                    ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.6)]"
                    : "border-white/10 bg-[#100D25] text-[#A5A0B8] hover:border-white/25 hover:text-white"
                }`}
              >
                {isEn ? "All games (3)" : "Tất cả game (3)"}
              </button>
              {BOOSTING_SHEETS.map((sheet) => (
                <button
                  key={sheet.key}
                  type="button"
                  onClick={() => setActiveGame(sheet.key)}
                  className={`k3-press inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium sm:px-3.5 ${
                    activeGame === sheet.key
                      ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.6)]"
                      : "border-white/10 bg-[#100D25] text-[#A5A0B8] hover:border-white/25 hover:text-white"
                  }`}
                >
                  <img
                    src={withBasePath(sheet.iconUrl)}
                    alt=""
                    aria-hidden="true"
                    width={16}
                    height={16}
                    className="h-4 w-4 rounded object-cover"
                  />
                  <span>{sheet.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Side-by-Side Split: Genshin Impact (Left) | Honkai: Star Rail (Right) */}
          {(showGenshin || showHsr) && (
            <div
              className={`grid gap-6 ${
                showGenshin && showHsr
                  ? "grid-cols-1 lg:grid-cols-2"
                  : "grid-cols-1"
              }`}
            >
              {showGenshin && renderSheetCard(genshinSheet, !showHsr)}
              {showHsr && renderSheetCard(hsrSheet, !showGenshin)}
            </div>
          )}

          {/* Wuthering Waves Wide Price Sheet */}
          {showWuwa && (
            <div className={showGenshin || showHsr ? "mt-6" : ""}>
              {renderSheetCard(wuwaSheet)}
            </div>
          )}

          <p className="mt-5 flex items-center gap-2 text-xs text-[#A5A0B8]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#22C55E]" />
            {isEn
              ? "100% account security guaranteed, with live progress updates via Facebook/Discord throughout the boost."
              : "Cam kết bảo mật tài khoản tuyệt đối, báo tiến độ trực tiếp qua Facebook/Discord trong suốt quá trình cày."}
          </p>
        </div>
      </div>

      {/* Smooth Zoom Lightbox */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!zoomedSheet}
        aria-label={zoomedSheet ? zoomedSheet.name : ""}
        className={`fixed inset-0 z-[90] flex items-center justify-center p-4 transition-[opacity,visibility,background-color] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          zoomedSheet
            ? "pointer-events-auto visible bg-black/85 opacity-100 backdrop-blur-[2px]"
            : "pointer-events-none invisible bg-black/0 opacity-0"
        }`}
        onClick={() => setZoomedSheet(null)}
      >
        <div
          className={`relative max-h-[92vh] w-full overflow-auto rounded-2xl border border-[#8B5CF6]/40 bg-[#0A081A] p-2.5 will-change-transform transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            zoomedSheet?.orientation === "portrait" ? "max-w-3xl" : "max-w-5xl"
          } ${
            zoomedSheet
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-95 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-2 flex items-center justify-between px-2 pt-1">
            {zoomedSheet && (
              <div className="flex items-center gap-2">
                <img
                  src={withBasePath(zoomedSheet.iconUrl)}
                  alt=""
                  width={24}
                  height={24}
                  className="h-6 w-6 rounded-md object-cover"
                />
                <span className="font-heading text-sm font-semibold text-white">
                  {isEn
                    ? `${zoomedSheet.name} – Boosting price sheet`
                    : `Bảng giá cày thuê ${zoomedSheet.name}`}
                </span>
              </div>
            )}
            <button
              type="button"
              tabIndex={zoomedSheet ? 0 : -1}
              onClick={() => setZoomedSheet(null)}
              className="k3-press ml-auto rounded-xl bg-white/10 p-2 text-white hover:bg-[#8B5CF6]"
              aria-label={isEn ? "Close" : "Đóng"}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {zoomedSheet && (
            <img
              src={withBasePath(zoomedSheet.imageUrl)}
              alt={
                isEn
                  ? `Enlarged ${zoomedSheet.name} Boosting Price Sheet`
                  : `Bảng giá cày thuê ${zoomedSheet.name} phóng to`
              }
              className="h-auto w-full rounded-xl"
            />
          )}
        </div>
      </div>
    </div>
  );
}
