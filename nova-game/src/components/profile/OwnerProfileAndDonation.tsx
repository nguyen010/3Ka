"use client";

import { useState } from "react";
import {
  Heart,
  QrCode,
  Sparkles,
  ZoomIn,
  X,
  Gamepad2,
  Compass,
} from "lucide-react";
import type { SiteSettings, SocialLink } from "@/types";
import { CONTACT_3K } from "@/config/contact";
import { BrandAppLogo } from "@/components/common/BrandAppLogo";
import { useAuthStore } from "@/hooks/useAuthStore";
import { withBasePath } from "@/lib/asset";

interface OwnerProfileAndDonationProps {
  settings: SiteSettings;
}

function SocialBrandIcon({ platform }: { platform: SocialLink["platform"] }) {
  return <BrandAppLogo brand={platform} size={18} />;
}

function SocialBadgeStyle(platform: SocialLink["platform"]) {
  switch (platform) {
    case "FACEBOOK":
      return "border-[#1877F2]/35 bg-[#1877F2]/10 hover:border-[#1877F2]/75 hover:bg-[#1877F2]/20 text-white";
    case "FACEBOOK_PAGE":
      return "border-[#0084FF]/35 bg-[#0084FF]/10 hover:border-[#0084FF]/75 hover:bg-[#0084FF]/20 text-white";
    case "YOUTUBE":
      return "border-[#FF0000]/35 bg-[#FF0000]/10 hover:border-[#FF0000]/75 hover:bg-[#FF0000]/20 text-white";
    case "DISCORD":
      return "border-[#5865F2]/35 bg-[#5865F2]/12 hover:border-[#5865F2]/75 hover:bg-[#5865F2]/22 text-white";
    case "TIKTOK":
      return "border-[#FF0050]/35 bg-[#FF0050]/10 hover:border-[#FF0050]/75 hover:bg-[#FF0050]/20 text-white";
    case "INSTAGRAM":
      return "border-[#E1306C]/40 bg-[#E1306C]/12 hover:border-[#E1306C]/80 hover:bg-[#E1306C]/22 text-white";
  }
}

export function OwnerProfileAndDonation({
  settings,
}: OwnerProfileAndDonationProps) {
  const [qrZoomOpen, setQrZoomOpen] = useState(false);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  const ownerSubtitle = isEn
    ? "3K Gaming Services"
    : "Dịch vụ gaming 3K";
  const ownerDescription = isEn
    ? "Top-up for WuWa, Genshin, ZZZ, HSR, PGR & more"
    : settings.ownerDescription;
  const ownerAdditional = isEn
    ? "Map exploration & event boosting on request"
    : settings.ownerAdditionalService;
  const ownerSupport = isEn
    ? "Dedicated support · Transparent process · Official receipts available 💜"
    : settings.ownerSupportMessage;

  const donationTitle = isEn ? "💛 Support 3K" : settings.donationTitle;
  const donationDesc = isEn
    ? "Every bit of support motivates us to keep growing and serving the community!"
    : settings.donationDescription;
  const donationBtn = isEn
    ? "Donate via Bank / WeScan"
    : settings.donationButtonLabel;
  const donationQrLabel = isEn
    ? "Scan QR to support"
    : "Quét mã QR để ủng hộ";

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 pb-5 sm:px-6 sm:pt-10 sm:pb-6 lg:px-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Owner Profile – 3K */}
        <div
          className="k3-glass relative overflow-hidden rounded-3xl p-5 sm:p-7 lg:col-span-7"
          style={{
            backgroundImage:
              "radial-gradient(280px circle at 92% 10%, rgba(244,63,94,0.12), transparent 70%), linear-gradient(155deg, rgba(18,19,28,0.86), rgba(12,13,20,0.92))",
          }}
        >
          <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-start sm:gap-6">
            {/* Circular Avatar */}
            <div className="relative shrink-0">
              <div className="relative h-24 w-24 rounded-full bg-gradient-to-tr from-[#8B5CF6] via-[#EC4899] to-[#C084FC] p-[3px] shadow-[0_0_24px_rgba(168,85,247,0.45)] sm:h-28 sm:w-28">
                <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-[#080817] bg-[#100D25]">
                  <img
                    src={withBasePath(settings.ownerAvatarUrl)}
                    alt={settings.ownerName}
                    width={112}
                    height={112}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              {settings.ownerBadgeUrl && (
                <div className="absolute -right-1 -bottom-1 h-9 w-9 overflow-hidden rounded-full border-2 border-[#FBBF24] bg-[#100D25] sm:h-10 sm:w-10">
                  <img
                    src={withBasePath(settings.ownerBadgeUrl)}
                    alt="3K Chibi"
                    width={40}
                    height={40}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="font-tech inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/40 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-medium text-[#C084FC]">
                <Sparkles className="h-3 w-3" />
                {ownerSubtitle}
              </div>

              <h1 className="font-tech mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {settings.ownerName}
              </h1>

              <div className="mt-2.5 space-y-1.5 text-sm leading-relaxed">
                <p className="flex items-center justify-center gap-2 font-medium text-white sm:justify-start">
                  <Gamepad2 className="h-4 w-4 shrink-0 text-[#C084FC]" />
                  <span>{ownerDescription}</span>
                </p>
                <p className="flex items-center justify-center gap-2 font-normal text-[#E2DCF7] sm:justify-start">
                  <Compass className="h-4 w-4 shrink-0 text-[#EC4899]" />
                  <span>
                    {isEn ? "Extra services: " : "Dịch vụ thêm: "}
                    {ownerAdditional}
                  </span>
                </p>
                <p className="text-xs font-normal text-[#A5A0B8]">
                  {ownerSupport}
                </p>
              </div>

              {/* Social Links with Official Brand Logos */}
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:mt-5 sm:justify-start sm:gap-2.5">
                <a
                  href={CONTACT_3K.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0068FF]/45 bg-[#0068FF]/15 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-[#0068FF]/85 hover:bg-[#0068FF]/25 sm:px-3.5"
                >
                  <BrandAppLogo brand="ZALO" size={18} />
                  <span>Zalo: {CONTACT_3K.zaloPhone}</span>
                </a>
                {settings.socialLinks
                  .filter((s) => s.isActive)
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors sm:px-3.5 ${SocialBadgeStyle(
                        s.platform
                      )}`}
                    >
                      <SocialBrandIcon platform={s.platform} />
                      <span>
                        {s.platform === "TIKTOK"
                          ? `TikTok: ${CONTACT_3K.tiktokUid}`
                          : s.label}
                      </span>
                    </a>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* Donation Section – Real Uploaded QR */}
        <div
          className="relative overflow-hidden rounded-3xl border border-[#FBBF24]/35 p-5 sm:p-7 lg:col-span-5"
          style={{
            backgroundImage:
              "radial-gradient(240px circle at 15% 90%, rgba(251,191,36,0.14), transparent 70%), linear-gradient(135deg, rgba(22,20,30,0.88) 0%, rgba(14,14,22,0.92) 100%)",
          }}
        >
          <div className="relative flex h-full flex-col items-center justify-between gap-5 sm:flex-row">
            {/* Left Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="font-tech inline-flex items-center gap-1.5 rounded-full border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-3 py-1 text-xs font-medium text-[#FBBF24]">
                <Heart className="h-3 w-3 fill-[#FBBF24]" />
                {isEn ? "Creator support" : "Ủng hộ nhà sáng tạo"}
              </div>
              <h2 className="font-heading mt-3 text-xl font-bold text-white">
                {donationTitle}
              </h2>
              <p className="mt-2 text-sm font-normal leading-relaxed text-[#A5A0B8]">
                {donationDesc}
              </p>
              <a
                href={settings.donationButtonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#140C00] transition-transform hover:scale-[1.02]"
              >
                <QrCode className="h-4 w-4" />
                {donationBtn}
              </a>
            </div>

            {/* Right Real QR */}
            <div className="flex shrink-0 flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setQrZoomOpen(true)}
                className="group relative h-32 w-32 overflow-hidden rounded-2xl border-2 border-[#FBBF24]/55 bg-white p-2 transition-transform hover:scale-[1.02] sm:h-36 sm:w-36"
                title={isEn ? "Tap to enlarge QR code" : "Bấm để phóng to mã QR"}
              >
                <img
                  src={withBasePath(settings.donationQrUrl)}
                  alt={isEn ? "3K Support QR Code" : "Mã QR ủng hộ 3K"}
                  width={144}
                  height={144}
                  decoding="async"
                  className="h-full w-full rounded-lg object-contain"
                />
                <span className="absolute right-1.5 bottom-1.5 flex items-center gap-1 rounded-md bg-[#080817]/85 px-1.5 py-0.5 text-[10px] font-medium text-white transition-colors group-hover:bg-[#8B5CF6]">
                  <ZoomIn className="h-3 w-3" />
                  {isEn ? "Zoom" : "Phóng to"}
                </span>
              </button>
              <span className="text-xs font-medium text-[#FBBF24]">
                {donationQrLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Smooth Scannable QR Lightbox */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!qrZoomOpen}
        className={`fixed inset-0 z-[90] flex items-center justify-center p-4 transition-[opacity,visibility,background-color] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          qrZoomOpen
            ? "pointer-events-auto visible bg-black/80 opacity-100 backdrop-blur-[2px]"
            : "pointer-events-none invisible bg-black/0 opacity-0"
        }`}
        onClick={() => setQrZoomOpen(false)}
      >
        <div
          className={`k3-glass relative w-full max-w-sm rounded-3xl p-6 text-center will-change-transform transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            qrZoomOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-3 scale-95 opacity-0"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            tabIndex={qrZoomOpen ? 0 : -1}
            onClick={() => setQrZoomOpen(false)}
            className="k3-press absolute top-4 right-4 rounded-xl bg-white/10 p-2 text-[#A5A0B8] hover:text-white"
            aria-label={isEn ? "Close QR" : "Đóng QR"}
          >
            <X className="h-4 w-4" />
          </button>
          <h4 className="font-heading text-lg font-semibold text-white">
            {donationTitle}
          </h4>
          <p className="mt-1 text-xs font-normal text-[#A5A0B8]">
            {isEn
              ? "Open your banking app or WeScan to scan the QR code"
              : "Mở ứng dụng ngân hàng hoặc WeScan để quét mã"}
          </p>
          <div className="mx-auto mt-5 w-64 rounded-2xl border-2 border-[#FBBF24]/60 bg-white p-3 shadow-2xl">
            <img
              src={withBasePath(settings.donationQrUrl)}
              alt={isEn ? "Enlarged 3K Donation QR" : "QR Donate 3K phóng to"}
              className="h-auto w-full rounded-xl object-contain"
            />
          </div>
          <p className="mt-4 text-xs font-medium text-[#FBBF24]">
            {donationQrLabel}
          </p>
        </div>
      </div>
    </section>
  );
}
