"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import type { SiteSettings, SocialLink } from "@/types";
import { CONTACT_3K } from "@/config/contact";
import { BrandAppLogo } from "@/components/common/BrandAppLogo";
import { useAuthStore } from "@/hooks/useAuthStore";
import { withBasePath } from "@/lib/asset";

interface SocialChannelsSectionProps {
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

export function SocialChannelsSection({
  settings,
}: SocialChannelsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const language = useAuthStore((s) => s.language);
  const pushToast = useAuthStore((s) => s.pushToast);
  const isEn = language === "en";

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
      descVi: "Cập nhật thông báo, bảng giá & bài đăng mới",
      descEn: "Announcements, price updates & latest posts",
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
      descVi: "Nhắn trực tiếp đặt nạp & cày thuê nhanh nhất",
      descEn: "Fastest way to top up, boost & chat directly",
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
      descVi: "Cộng đồng giao lưu, hỗ trợ & báo tiến độ",
      descEn: "Community hangout, support & progress updates",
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

  return (
    <section
      id="lien-he"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-5 sm:px-6 sm:pb-6 lg:px-8"
    >
      <div className="k3-glass rounded-3xl p-5 sm:p-7">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-heading flex items-center gap-2.5 text-lg font-bold text-white sm:text-xl">
              <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
              {isEn
                ? "Official contact & social links"
                : "Kênh liên hệ & mạng xã hội chính chủ"}
            </h2>
            <p className="mt-1 text-xs text-[#A5A0B8] sm:text-sm">
              {isEn
                ? "Tap any avatar or card below to open 3K's verified profile directly."
                : "Bấm trực tiếp vào ảnh đại diện hoặc thẻ bên dưới để mở thẳng trang chính chủ của 3K."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {socialCards.map((item) => (
            <div
              key={item.id}
              className={`k3-glass-hover group relative flex items-center justify-between gap-2.5 rounded-2xl border bg-[#100D25]/92 p-3 sm:p-3.5 ${item.borderClass}`}
            >
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
              >
                {/* Real Account Avatar + Corner Platform Badge */}
                <div className="relative shrink-0">
                  <div
                    className={`h-12 w-12 overflow-hidden rounded-full bg-[#17132F] ring-2 transition-transform duration-300 group-hover:scale-105 ${item.ringClass}`}
                  >
                    <img
                      src={withBasePath(item.avatarUrl)}
                      alt={`${isEn ? item.titleEn : item.titleVi} – ${item.accountName}`}
                      width={48}
                      height={48}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#100D25] bg-[#100D25] shadow-md">
                    <BrandAppLogo
                      brand={item.brand}
                      size={15}
                      className="rounded-full"
                    />
                  </span>
                </div>

                {/* Account Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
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
                  className="k3-press flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#D4CEE6] hover:border-[#C084FC]/60 hover:bg-[#8B5CF6]/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C084FC]"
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
                    <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
