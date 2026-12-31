"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, ExternalLink, X } from "lucide-react";
import type { SiteSettings } from "@/types";
import { CONTACT_3K } from "@/config/contact";
import { BrandAppLogo } from "@/components/common/BrandAppLogo";
import { useAuthStore } from "@/hooks/useAuthStore";

interface FooterProps {
  settings: SiteSettings;
}

type PolicyKey = "guide" | "privacy" | "support" | null;

const POLICIES_VI: Record<
  Exclude<PolicyKey, null>,
  { title: string; bullets: string[] }
> = {
  guide: {
    title: "Hướng dẫn đặt lịch cày thuê – 3K",
    bullets: [
      "Xem bảng giá chi tiết theo từng tựa game (Genshin Impact, Honkai: Star Rail, Wuthering Waves) ngay trên trang chủ.",
      `Nhắn trực tiếp cho 3K qua Zalo (${CONTACT_3K.zaloPhone}), Facebook cá nhân, Page 3K hoặc Discord Server để báo gói cần cày và hẹn giờ.`,
      "3K sẽ xác nhận chi phí, thời gian hoàn thành và cập nhật tiến độ trực tiếp trong suốt quá trình cày.",
    ],
  },
  privacy: {
    title: "Cam kết bảo mật tài khoản – 3K",
    bullets: [
      "Cày tay 100%, tuyệt đối không dùng phần mềm thứ ba, hack hay can thiệp file game.",
      "Website không thu thập hay lưu trữ thông tin đăng nhập tài khoản game của khách hàng.",
      "Mọi trao đổi đều thực hiện trực tiếp 1-1 qua các kênh liên hệ chính chủ của 3K được niêm yết trên trang này.",
    ],
  },
  support: {
    title: "Hỗ trợ & trao đổi trực tiếp – 3K",
    bullets: [
      `Thời gian hoạt động thường xuyên: 08:00 – 02:00 hàng ngày.`,
      `Liên hệ nhanh nhất qua Zalo ${CONTACT_3K.zaloPhone}, Facebook cá nhân, Facebook Page hoặc Discord Server.`,
      "Luôn giải đáp tận tình mọi thắc mắc về gói cày, tiến độ tài khoản hoặc lịch nhận đơn.",
    ],
  },
};

const POLICIES_EN: Record<
  Exclude<PolicyKey, null>,
  { title: string; bullets: string[] }
> = {
  guide: {
    title: "How to Book Boosting – 3K",
    bullets: [
      "Check the detailed price sheets for Genshin Impact, Honkai: Star Rail, and Wuthering Waves right on the homepage.",
      `Message 3K directly via Zalo (${CONTACT_3K.zaloPhone}), Facebook, Page 3K, or Discord Server to confirm your request and schedule.`,
      "3K will confirm the price, estimated time, and share live progress updates throughout the boost.",
    ],
  },
  privacy: {
    title: "Account Security Commitment – 3K",
    bullets: [
      "100% hand-played — strictly no third-party tools, cheats, or modified game files.",
      "This website does not collect or store any game account credentials.",
      "All communication is handled strictly 1-on-1 through 3K's verified channels listed on this site.",
    ],
  },
  support: {
    title: "Direct Support – 3K",
    bullets: [
      "Active hours: 08:00 – 02:00 daily.",
      `Fastest response via Zalo ${CONTACT_3K.zaloPhone}, personal Facebook, Facebook Page, or Discord Server.`,
      "Happy to answer any questions about boosting packages, progress updates, or availability.",
    ],
  },
};

export function Footer({ settings }: FooterProps) {
  const [policyModal, setPolicyModal] = useState<PolicyKey>(null);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";
  const policies = isEn ? POLICIES_EN : POLICIES_VI;

  const footerDesc = isEn
    ? "3K's official personal hub — bringing together 100% hand-played game boosting (Genshin Impact, Honkai: Star Rail, Wuthering Waves), donation info, and all verified social channels."
    : "Trang giới thiệu chính chủ của 3K — tổng hợp dịch vụ cày thuê game thủ công 100% (Genshin Impact, Honkai: Star Rail, Wuthering Waves), thông tin donate và toàn bộ mạng xã hội chính thức.";

  const supportHours = isEn ? "08:00 – 02:00 daily" : settings.supportHours;

  return (
    <footer className="relative z-10 mt-16 border-t border-white/10 bg-[#0C0D14]/92 sm:mt-20">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-9 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <div className="h-10 w-10 overflow-hidden rounded-xl border border-[#C084FC]/60 bg-[#120D24] shadow-[0_0_20px_rgba(139,92,246,0.45)] transition-transform duration-200 group-hover:scale-105">
                <img
                  src="/images/brand-hsin-chibi.png"
                  alt="3K Chibi Hsin"
                  width={40}
                  height={40}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="font-tech text-xl font-bold tracking-tight text-white">
                3K
              </span>
            </Link>
            <p className="text-sm font-normal leading-relaxed text-[#A5A0B8]">
              {footerDesc}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#17132F]/80 px-3 py-1.5 text-xs font-medium text-[#C084FC]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {isEn ? "Active:" : "Hoạt động:"} {supportHours}
            </div>
          </div>

          {/* Quick Sections */}
          <div>
            <h3 className="font-heading mb-4 text-sm font-semibold text-white">
              {isEn ? "Quick sections" : "Nội dung chính"}
            </h3>
            <ul className="space-y-2.5 text-sm font-normal text-[#A5A0B8]">
              <li>
                <a href="/#gioi-thieu" className="transition hover:text-[#C084FC]">
                  {isEn ? "About 3K" : "Giới thiệu cá nhân"}
                </a>
              </li>
              <li>
                <a href="/#lien-he" className="transition hover:text-[#C084FC]">
                  {isEn ? "Social links & contact" : "Mạng xã hội & liên hệ"}
                </a>
              </li>
              <li>
                <a href="/#cay-thue" className="transition hover:text-[#C084FC]">
                  {isEn ? "Boosting price sheets" : "Bảng giá cày thuê game"}
                </a>
              </li>
              <li>
                <a href="/#donate" className="transition hover:text-[#C084FC]">
                  {isEn ? "Donate / Support 3K" : "Thông tin Donate"}
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Contact Links */}
          <div>
            <h3 className="font-heading mb-4 text-sm font-semibold text-white">
              {isEn ? "Contact 3K directly" : "Liên hệ chính chủ 3K"}
            </h3>
            <ul className="space-y-2.5 text-sm font-normal text-[#A5A0B8]">
              <li>
                <a
                  href={CONTACT_3K.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-sky-300 transition hover:text-white"
                >
                  <BrandAppLogo brand="ZALO" size={18} />
                  <span>Zalo: {CONTACT_3K.zaloPhone}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                </a>
              </li>
              {settings.socialLinks
                .filter((s) => s.isActive)
                .map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 transition hover:text-[#C084FC]"
                    >
                      <BrandAppLogo brand={s.platform} size={18} />
                      <span>
                        {s.platform === "TIKTOK"
                          ? `TikTok: ${CONTACT_3K.tiktokUid}`
                          : s.platform === "FACEBOOK_PAGE"
                            ? "Facebook Page (3K)"
                            : s.platform === "FACEBOOK"
                              ? "Facebook (Bằng Nguyên)"
                              : s.label}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          {/* Policies & Support */}
          <div>
            <h3 className="font-heading mb-4 text-sm font-semibold text-white">
              {isEn ? "Guides & commitments" : "Hướng dẫn & cam kết"}
            </h3>
            <ul className="space-y-2.5 text-sm font-normal text-[#A5A0B8]">
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal("guide")}
                  className="cursor-pointer transition hover:text-[#C084FC]"
                >
                  {isEn ? "How to book boosting" : "Hướng dẫn đặt lịch cày thuê"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal("privacy")}
                  className="cursor-pointer transition hover:text-[#C084FC]"
                >
                  {isEn ? "Account security commitment" : "Cam kết bảo mật tài khoản"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal("support")}
                  className="cursor-pointer transition hover:text-[#C084FC]"
                >
                  {isEn ? "Direct support info" : "Thông tin hỗ trợ trực tiếp"}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-[#A5A0B8] sm:mt-12 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} 3K. All rights reserved.</p>
          <p className="text-[#A5A0B8]/80">
            {isEn
              ? "Official personal profile, boosting & donation hub"
              : "Trang giới thiệu cá nhân, cày thuê game & thông tin donate chính chủ"}
          </p>
        </div>
      </div>

      {/* Smooth Policy Modal */}
      {policyModal && (
        <div
          className="k3-backdrop-in fixed inset-0 z-[85] flex items-center justify-center bg-black/80 p-4 backdrop-blur-[2px]"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="k3-glass k3-modal-in w-full max-w-lg rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h4 className="font-heading text-lg font-semibold text-white">
                {policies[policyModal].title}
              </h4>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="k3-press cursor-pointer rounded-lg p-1.5 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
                aria-label={isEn ? "Close" : "Đóng"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="space-y-3 text-sm leading-relaxed text-[#E2DCF7]">
              {policies[policyModal].bullets.map((b, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A855F7]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </footer>
  );
}
