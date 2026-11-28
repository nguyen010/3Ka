"use client";

import { useState } from "react";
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

const SERVICES_VI = [
  {
    title: "Chạy map 100% & khám phá thế giới",
    desc: "Thu thập rương, Sonance Casket / Thần Đồng, điểm dịch chuyển cho Wuthering Waves, Genshin Impact.",
  },
  {
    title: "Cày sự kiện & nhiệm vụ cốt truyện",
    desc: "Hoàn thành nhanh các sự kiện giới hạn thời gian để bạn không bỏ lỡ bất kỳ nguyên thạch / Astrites nào.",
  },
  {
    title: "Chăm acc & đẩy tiến độ hàng ngày",
    desc: "Xả nhựa/Waveplate, làm nhiệm vụ ngày, vượt Tháp / La Hoàn / Vũ Trụ Mô Phỏng thủ công 100%.",
  },
];

const SERVICES_EN = [
  {
    title: "100% map exploration & collectibles",
    desc: "Chests, Sonance Caskets / Oculi, resonance beacons & waypoints for Wuthering Waves & Genshin Impact.",
  },
  {
    title: "Limited events & story quests",
    desc: "Fast completion of time-limited events and story chapters so you never miss any Astrites or Primogems.",
  },
  {
    title: "Daily maintenance & endgame clears",
    desc: "Waveplate/Resin spending, daily commissions, Tower of Adversity / Spiral Abyss / Simulated Universe 100% by hand.",
  },
];

export function CayThueClient({ facebookUrl, discordUrl }: CayThueClientProps) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";
  const services = isEn ? SERVICES_EN : SERVICES_VI;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#101119]/85 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-[#C084FC]/60 hover:text-white"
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
                ? "100% hand-played with zero third-party tools. Supporting Wuthering Waves, Genshin Impact, Honkai: Star Rail, Zenless Zone Zero & PGR."
                : "Cày tay 100%, không dùng phần mềm thứ ba, hỗ trợ Wuthering Waves, Genshin Impact, Honkai: Star Rail, Zenless Zone Zero và PGR."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-2.5">
            <a
              href={CONTACT_3K.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#0068FF]/50 bg-[#0068FF]/18 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#0068FF] hover:bg-[#0068FF]/30 sm:px-4"
            >
              <BrandAppLogo brand="ZALO" size={20} />
              <span>Zalo: {CONTACT_3K.zaloPhone}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#1877F2]/45 bg-[#1877F2]/15 px-3.5 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#1877F2] hover:bg-[#1877F2]/28 sm:px-4"
            >
              <BrandAppLogo brand="FACEBOOK" size={20} />
              <span>Facebook 3K</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#5865F2]/45 bg-[#5865F2]/15 px-3.5 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#5865F2] hover:bg-[#5865F2]/28 sm:px-4"
            >
              <BrandAppLogo brand="DISCORD" size={20} />
              <span>Discord Server</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <a
              href={CONTACT_3K.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#FF0050]/45 bg-[#FF0050]/14 px-3.5 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#FF0050] hover:bg-[#FF0050]/25 sm:px-4"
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

        {/* Real Price Board Image */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-semibold text-white sm:text-lg">
              {isEn
                ? "Detailed boosting price sheet"
                : "Bảng giá cày thuê chi tiết"}
            </h2>
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-[#E2DCF7] hover:bg-[#8B5CF6]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              {isEn ? "Enlarge" : "Xem phóng to"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="group relative block w-full overflow-hidden rounded-2xl border border-[#8B5CF6]/35 bg-[#0A081A]"
          >
            <img
              src={withBasePath("/images/caythue.jpg")}
              alt={
                isEn
                  ? "3K Game Boosting Price Sheet"
                  : "Bảng giá cày thuê game 3K"
              }
              className="h-auto w-full object-contain"
            />
          </button>

          <p className="mt-4 flex items-center gap-2 text-xs text-[#A5A0B8]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#22C55E]" />
            {isEn
              ? "100% account security guaranteed, with live progress updates via Facebook/Discord throughout the boost."
              : "Cam kết bảo mật tài khoản tuyệt đối, báo tiến độ trực tiếp qua Facebook/Discord trong suốt quá trình cày."}
          </p>
        </div>
      </div>

      {/* Smooth Lightbox */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!zoomOpen}
        className={`fixed inset-0 z-[90] flex items-center justify-center p-4 transition-[opacity,visibility,background-color] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          zoomOpen
            ? "pointer-events-auto visible bg-black/85 opacity-100 backdrop-blur-[2px]"
            : "pointer-events-none invisible bg-black/0 opacity-0"
        }`}
        onClick={() => setZoomOpen(false)}
      >
        <div
          className={`relative max-h-[90vh] max-w-5xl overflow-auto rounded-2xl border border-[#8B5CF6]/40 bg-[#0A081A] p-2 will-change-transform transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            zoomOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-95 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            tabIndex={zoomOpen ? 0 : -1}
            onClick={() => setZoomOpen(false)}
            className="k3-press absolute top-3 right-3 rounded-xl bg-black/75 p-2 text-white hover:bg-[#8B5CF6]"
            aria-label={isEn ? "Close" : "Đóng"}
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={withBasePath("/images/caythue.jpg")}
            alt={
              isEn
                ? "Enlarged Boosting Price Sheet"
                : "Bảng giá cày thuê phóng to"
            }
            className="h-auto w-full rounded-xl"
          />
        </div>
      </div>
    </div>
  );
}
