"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Gamepad2,
  Heart,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Sparkles,
  Swords,
  X,
  ZoomIn,
} from "lucide-react";
import type { SiteSettings, SocialLink } from "@/types";
import { CONTACT_3K } from "@/config/contact";
import { BrandAppLogo } from "@/components/common/BrandAppLogo";
import { BoostingSection } from "@/components/cay-thue/BoostingSection";
import { useAuthStore } from "@/hooks/useAuthStore";
import { withBasePath } from "@/lib/asset";

interface PersonalIntroHubProps {
  settings: SiteSettings;
}

interface SocialCardItem {
  id: string;
  brand: SocialLink["platform"] | "ZALO";
  avatarUrl: string;
  titleVi: string;
  titleEn: string;
  accountName: string;
  descVi: string;
  descEn: string;
  url: string;
  copyValue?: string;
  borderClass: string;
  ringClass: string;
}

export function PersonalIntroHub({ settings }: PersonalIntroHubProps) {
  const [qrZoomOpen, setQrZoomOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const language = useAuthStore((s) => s.language);
  const pushToast = useAuthStore((s) => s.pushToast);
  const isEn = language === "en";

  useEffect(() => {
    if (!qrZoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQrZoomOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [qrZoomOpen]);

  const handleCopy = async (id: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      pushToast({
        title: isEn ? `Copied ${label}` : `Đã sao chép ${label}`,
        description: value,
        variant: "success",
      });
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      pushToast({
        title: isEn ? "Could not copy" : "Không thể sao chép",
        description: value,
        variant: "error",
      });
    }
  };

  const findSocialUrl = (platform: SocialLink["platform"], fallback: string) =>
    settings.socialLinks.find((s) => s.platform === platform && s.isActive)
      ?.url || fallback;

  const socialCards: SocialCardItem[] = [
    {
      id: "facebook",
      brand: "FACEBOOK",
      avatarUrl: "/images/socials/facebook.jpg",
      titleVi: "Facebook cá nhân",
      titleEn: "Personal Facebook",
      accountName: "Bằng Nguyên",
      descVi: "Trang cá nhân chính chủ của 3K",
      descEn: "3K's official personal profile",
      url: findSocialUrl("FACEBOOK", CONTACT_3K.facebookUrl),
      borderClass: "border-[#1877F2]/35 hover:border-[#1877F2]/85",
      ringClass: "ring-[#1877F2]/55",
    },
    {
      id: "facebook-page",
      brand: "FACEBOOK_PAGE",
      avatarUrl: "/images/socials/facebook-page.jpg",
      titleVi: "Facebook Page",
      titleEn: "Facebook Page",
      accountName: "3K",
      descVi: "Cập nhật thông báo, lịch cày & bài đăng mới",
      descEn: "Announcements, schedules & latest posts",
      url: findSocialUrl("FACEBOOK_PAGE", CONTACT_3K.facebookPageUrl),
      borderClass: "border-[#3B82F6]/35 hover:border-[#60A5FA]/85",
      ringClass: "ring-[#3B82F6]/55",
    },
    {
      id: "zalo",
      brand: "ZALO",
      avatarUrl: settings.ownerAvatarUrl || "/images/owner-3k.jpg",
      titleVi: "Zalo cá nhân",
      titleEn: "Personal Zalo",
      accountName: CONTACT_3K.zaloPhone,
      descVi: "Nhắn trực tiếp đặt lịch cày thuê nhanh nhất",
      descEn: "Fastest way to book boosting & chat directly",
      url: CONTACT_3K.zaloUrl,
      copyValue: CONTACT_3K.zaloPhone,
      borderClass: "border-[#0068FF]/35 hover:border-[#0068FF]/85",
      ringClass: "ring-[#0068FF]/55",
    },
    {
      id: "instagram",
      brand: "INSTAGRAM",
      avatarUrl: "/images/socials/instagram.jpg",
      titleVi: "Instagram",
      titleEn: "Instagram",
      accountName: `Three K · @${CONTACT_3K.instagramHandle}`,
      descVi: "Khoảnh khắc game & cập nhật hàng ngày",
      descEn: "Gaming highlights & daily updates",
      url: findSocialUrl("INSTAGRAM", CONTACT_3K.instagramUrl),
      borderClass: "border-[#E1306C]/35 hover:border-[#E1306C]/85",
      ringClass: "ring-[#E1306C]/55",
    },
    {
      id: "tiktok",
      brand: "TIKTOK",
      avatarUrl: "/images/socials/tiktok.jpg",
      titleVi: "TikTok",
      titleEn: "TikTok",
      accountName: `3K · @${CONTACT_3K.tiktokUid}`,
      descVi: "Clip ngắn Gacha, showcase & giải trí",
      descEn: "Short Gacha clips, showcases & fun edits",
      url: findSocialUrl("TIKTOK", CONTACT_3K.tiktokUrl),
      copyValue: CONTACT_3K.tiktokUid,
      borderClass: "border-[#FF0050]/35 hover:border-[#FF0050]/85",
      ringClass: "ring-[#FF0050]/55",
    },
    {
      id: "discord",
      brand: "DISCORD",
      avatarUrl: "/images/socials/discord.png",
      titleVi: "Discord Server",
      titleEn: "Discord Server",
      accountName: "Aurelia",
      descVi: "Cộng đồng giao lưu, hỏi đáp & báo tiến độ",
      descEn: "Community hangout, Q&A & progress updates",
      url: findSocialUrl("DISCORD", CONTACT_3K.discordUrl),
      borderClass: "border-[#5865F2]/35 hover:border-[#5865F2]/85",
      ringClass: "ring-[#5865F2]/55",
    },
    {
      id: "youtube",
      brand: "YOUTUBE",
      avatarUrl: "/images/socials/youtube.jpg",
      titleVi: "YouTube",
      titleEn: "YouTube",
      accountName: "3K · @3Kneh",
      descVi: "Video gameplay, hướng dẫn & lưu trữ",
      descEn: "Gameplay videos, guides & archives",
      url: findSocialUrl("YOUTUBE", CONTACT_3K.youtubeUrl),
      borderClass: "border-[#FF0000]/35 hover:border-[#FF0000]/85",
      ringClass: "ring-[#FF0000]/55",
    },
  ];

  const supportHours = isEn ? "08:00 – 02:00 daily" : settings.supportHours;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pt-6 pb-8 sm:space-y-12 sm:px-6 sm:pt-10 lg:px-8">
      {/* SECTION 1: HERO PROFILE (3K) + DONATE CARD */}
      <section
        id="gioi-thieu"
        className="grid scroll-mt-20 grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6"
      >
        {/* Left: Personal Profile & Bio */}
        <div
          className="k3-glass relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-7"
          style={{
            backgroundImage:
              "radial-gradient(300px circle at 92% 8%, rgba(236,72,153,0.12), transparent 70%), linear-gradient(155deg, rgba(18,19,28,0.88), rgba(12,13,20,0.94))",
          }}
        >
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            {/* Avatar + Chibi Badge */}
            <div className="relative shrink-0">
              <div className="h-28 w-28 rounded-full bg-gradient-to-tr from-[#8B5CF6] via-[#EC4899] to-[#C084FC] p-[3px] shadow-[0_0_28px_rgba(168,85,247,0.45)] sm:h-32 sm:w-32">
                <div className="h-full w-full overflow-hidden rounded-full border-2 border-[#080817] bg-[#100D25]">
                  <img
                    src={withBasePath(settings.ownerAvatarUrl)}
                    alt="3K"
                    width={128}
                    height={128}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              {settings.ownerBadgeUrl && (
                <div className="absolute -right-1 -bottom-1 h-10 w-10 overflow-hidden rounded-full border-2 border-[#FBBF24] bg-[#100D25] shadow-lg sm:h-11 sm:w-11">
                  <img
                    src={withBasePath(settings.ownerBadgeUrl)}
                    alt="3K Chibi"
                    width={44}
                    height={44}
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Bio Details */}
            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="font-tech inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/40 bg-[#8B5CF6]/15 px-3 py-1 text-xs font-medium text-[#C084FC]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {isEn ? "Official Personal Hub" : "Trang giới thiệu chính chủ"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/12 px-2.5 py-1 text-xs font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {isEn ? "Boosting Open" : "Đang nhận cày thuê"}
                </span>
              </div>

              <h1 className="font-tech mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                3K
              </h1>

              <p className="mt-2.5 text-sm leading-relaxed text-[#E2DCF7] sm:text-[15px]">
                {isEn
                  ? "Hi, I'm 3K — offering 100% hand-played game boosting for Genshin Impact, Honkai: Star Rail, and Wuthering Waves. Here you'll find my boosting price sheets, donation QR, and all official social links in one place."
                  : "Chào mọi người, mình là 3K — nhận cày thuê thủ công 100% cho Genshin Impact, Honkai: Star Rail và Wuthering Waves (chạy map, sự kiện, nhiệm vụ, xả nhựa & endgame). Trang này tổng hợp bảng giá cày thuê, thông tin donate và toàn bộ kênh liên hệ chính chủ của mình."}
              </p>

              {/* Quick Info Pills */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#C7C1D9] sm:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#100D25]/90 px-3 py-1.5">
                  <Gamepad2
                    className="h-3.5 w-3.5 text-[#C084FC]"
                    aria-hidden="true"
                  />
                  Genshin · HSR · WuWa
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#100D25]/90 px-3 py-1.5">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[#22C55E]"
                    aria-hidden="true"
                  />
                  {isEn ? "100% hand-played" : "Cày tay 100%"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#100D25]/90 px-3 py-1.5">
                  <Clock
                    className="h-3.5 w-3.5 text-[#FBBF24]"
                    aria-hidden="true"
                  />
                  {supportHours}
                </span>
              </div>

              {/* Action Hierarchy: 1 Primary CTA + 1 Subordinate CTA */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <a
                  href="#cay-thue"
                  className="k3-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
                >
                  <Swords className="h-4 w-4" aria-hidden="true" />
                  {isEn ? "View boosting prices" : "Xem bảng giá cày thuê"}
                </a>
                <a
                  href="#lien-he"
                  className="k3-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {isEn ? "Contact & socials" : "Liên hệ & mạng xã hội"}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Donate Card */}
        <div
          id="donate"
          className="relative scroll-mt-20 overflow-hidden rounded-3xl border border-[#FBBF24]/35 p-6 sm:p-7 lg:col-span-5"
          style={{
            backgroundImage:
              "radial-gradient(260px circle at 15% 90%, rgba(251,191,36,0.14), transparent 70%), linear-gradient(135deg, rgba(22,20,30,0.9) 0%, rgba(14,14,22,0.94) 100%)",
          }}
        >
          <div className="flex h-full flex-col items-center justify-between gap-5 sm:flex-row lg:flex-col xl:flex-row">
            <div className="flex-1 text-center sm:text-left lg:text-center xl:text-left">
              <div className="font-tech inline-flex items-center gap-1.5 rounded-full border border-[#FBBF24]/35 bg-[#FBBF24]/10 px-3 py-1 text-xs font-medium text-[#FBBF24]">
                <Heart
                  className="h-3.5 w-3.5 fill-[#FBBF24]"
                  aria-hidden="true"
                />
                {isEn ? "Support 3K" : "Ủng hộ 3K"}
              </div>

              <h2 className="font-heading mt-3 text-xl font-bold text-white sm:text-2xl">
                {isEn ? "Donate to 3K" : "Thông tin Donate"}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-[#B8B2CC]">
                {isEn
                  ? "Every bit of support is huge motivation for 3K to keep creating content and helping the gaming community."
                  : "Cảm ơn mọi người đã luôn theo dõi và đồng hành cùng 3K. Mọi sự ủng hộ đều là động lực lớn để mình tiếp tục phát triển!"}
              </p>

              <a
                href={settings.donationButtonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="k3-press mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] px-4 py-2.5 text-xs font-semibold text-[#140C00] shadow-md hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                {isEn
                  ? "Donate via WeScan / Bank"
                  : "Donate qua WeScan / Ngân hàng"}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* Real QR Code */}
            <div className="flex shrink-0 flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setQrZoomOpen(true)}
                className="group relative h-36 w-36 cursor-pointer overflow-hidden rounded-2xl border-2 border-[#FBBF24]/55 bg-white p-2 shadow-xl transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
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
                  <ZoomIn className="h-3 w-3" aria-hidden="true" />
                  {isEn ? "Zoom" : "Phóng to"}
                </span>
              </button>
              <span className="text-xs font-medium text-[#FBBF24]">
                {isEn ? "Scan QR to donate" : "Quét mã QR để ủng hộ"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: OFFICIAL SOCIAL LINKS & CONTACT HUB (WITH REAL PROFILE AVATARS) */}
      <section id="lien-he" className="scroll-mt-20">
        <div className="k3-glass rounded-3xl p-5 sm:p-8">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-heading flex items-center gap-2.5 text-xl font-bold text-white sm:text-2xl">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
                {isEn
                  ? "Official contact & social links"
                  : "Kênh liên hệ & mạng xã hội chính chủ"}
              </h2>
              <p className="mt-1.5 text-sm text-[#A5A0B8]">
                {isEn
                  ? "Tap any avatar or card below to open 3K's verified profile directly."
                  : "Bấm trực tiếp vào ảnh đại diện hoặc thẻ bên dưới để mở thẳng trang chính chủ của 3K."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {socialCards.map((item) => (
              <div
                key={item.id}
                className={`k3-glass-hover group relative flex items-center justify-between gap-3 rounded-2xl border bg-[#100D25]/92 p-3.5 sm:p-4 ${item.borderClass}`}
              >
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 flex-1 items-center gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
                >
                  {/* Real Account Avatar + Corner Platform Badge */}
                  <div className="relative shrink-0">
                    <div
                      className={`h-14 w-14 overflow-hidden rounded-full bg-[#17132F] ring-2 transition-transform duration-300 group-hover:scale-105 ${item.ringClass}`}
                    >
                      <img
                        src={withBasePath(item.avatarUrl)}
                        alt={`${isEn ? item.titleEn : item.titleVi} – ${item.accountName}`}
                        width={56}
                        height={56}
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="absolute -right-0.5 -bottom-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#100D25] bg-[#100D25] shadow-md">
                      <BrandAppLogo
                        brand={item.brand}
                        size={18}
                        className="rounded-full"
                      />
                    </span>
                  </div>

                  {/* Account Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="font-heading truncate text-sm font-semibold text-white group-hover:text-[#E9D5FF]">
                        {isEn ? item.titleEn : item.titleVi}
                      </p>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-[#A5A0B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="font-tech truncate text-xs font-semibold text-[#C084FC]">
                      {item.accountName}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#A5A0B8]">
                      {isEn ? item.descEn : item.descVi}
                    </p>
                  </div>
                </a>

                {item.copyValue && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        item.id,
                        item.copyValue!,
                        isEn ? item.titleEn : item.titleVi
                      )
                    }
                    className="k3-press flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#D4CEE6] hover:border-[#C084FC]/60 hover:bg-[#8B5CF6]/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
                    aria-label={
                      isEn
                        ? `Copy ${item.accountName}`
                        : `Sao chép ${item.accountName}`
                    }
                    title={
                      isEn
                        ? `Copy ${item.accountName}`
                        : `Sao chép ${item.accountName}`
                    }
                  >
                    {copiedId === item.id ? (
                      <Check className="h-4 w-4 text-[#22C55E]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: GAME BOOSTING SERVICE & PRICE SHEETS */}
      <section id="cay-thue" className="scroll-mt-20">
        <BoostingSection headingTag="h2" />
      </section>

      {/* Smooth Scannable QR Lightbox */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!qrZoomOpen}
        aria-label={isEn ? "3K Donation QR Code" : "Mã QR ủng hộ 3K"}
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
            className="k3-press absolute top-4 right-4 cursor-pointer rounded-xl bg-white/10 p-2 text-[#A5A0B8] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
            aria-label={isEn ? "Close QR" : "Đóng QR"}
          >
            <X className="h-4 w-4" />
          </button>
          <h4 className="font-heading text-lg font-semibold text-white">
            {isEn ? "Donate to 3K" : "Ủng hộ cho 3K"}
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
            {isEn ? "Scan QR to support 3K" : "Quét mã QR để ủng hộ 3K"}
          </p>
        </div>
      </div>
    </div>
  );
}
