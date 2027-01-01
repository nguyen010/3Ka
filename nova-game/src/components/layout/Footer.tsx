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

type PolicyKey = "terms" | "privacy" | "refund" | null;

const POLICIES_VI: Record<
  Exclude<PolicyKey, null>,
  { title: string; bullets: string[] }
> = {
  terms: {
    title: "Hướng dẫn đặt nạp – 3KNapGame",
    bullets: [
      "Website dùng để xem bảng giá và thêm các gói bạn muốn mua vào giỏ hàng để tự động tính tổng tiền.",
      `Sau khi chọn xong, hãy chụp màn hình giỏ hàng hoặc sao chép danh sách gửi trực tiếp cho 3K qua Zalo (${CONTACT_3K.zaloPhone}), Facebook, Discord Server hoặc TikTok (${CONTACT_3K.tiktokUid}).`,
      "3K sẽ xác nhận đơn, gửi thông tin chuyển khoản trực tiếp và tiến hành nạp nhanh chóng cho bạn.",
    ],
  },
  privacy: {
    title: "Chính sách bảo mật – 3KNapGame",
    bullets: [
      "Website không yêu cầu đăng nhập tài khoản và không thu thập hay lưu trữ thông tin đăng nhập game của khách hàng.",
      "Với các đơn nạp LOGIN, 3K chỉ trao đổi trực tiếp 1-1 qua kênh liên hệ chính chủ và ưu tiên xác thực OTP khi vào nạp.",
      "Mọi giao dịch đều minh bạch và hỗ trợ gửi ảnh hóa đơn (bill) chính hãng khi khách hàng yêu cầu.",
    ],
  },
  refund: {
    title: "Chính sách hoàn tiền – 3KNapGame",
    bullets: [
      "Hoàn tiền 100% nếu gói nạp chưa được xử lý hoặc phát sinh sự cố từ phía kênh nạp.",
      "Với đơn nạp UID đã chuyển thành công vào đúng UID khách hàng cung cấp, giao dịch không thể hoàn tác theo quy định nhà phát hành.",
      `Mọi thắc mắc hoặc đối soát được 3K xử lý trực tiếp qua Zalo ${CONTACT_3K.zaloPhone} / Facebook / Discord.`,
    ],
  },
};

const POLICIES_EN: Record<
  Exclude<PolicyKey, null>,
  { title: string; bullets: string[] }
> = {
  terms: {
    title: "How to Order – 3KNapGame",
    bullets: [
      "Use this website to browse up-to-date prices and add packs to your cart to automatically calculate the total.",
      `Once ready, take a screenshot of your cart or copy the order list and send it directly to 3K via Zalo (${CONTACT_3K.zaloPhone}), Facebook, Discord Server, or TikTok (${CONTACT_3K.tiktokUid}).`,
      "3K will confirm the latest price, provide bank transfer details directly, and fulfill your order swiftly.",
    ],
  },
  privacy: {
    title: "Privacy Policy – 3KNapGame",
    bullets: [
      "This website does not require user login and never collects or stores your game account credentials.",
      "For LOGIN top-ups, 3K communicates strictly 1-on-1 via official channels and prioritizes OTP verification during fulfillment.",
      "Every transaction is transparent, with official receipt screenshots available upon request.",
    ],
  },
  refund: {
    title: "Refund Policy – 3KNapGame",
    bullets: [
      "100% refund if your order has not yet been processed or encounters an issue on the top-up channel.",
      "For UID top-ups already delivered to the exact UID you provided, transactions cannot be reversed per publisher policy.",
      `All support inquiries and verifications are handled directly by 3K via Zalo ${CONTACT_3K.zaloPhone} / Facebook / Discord.`,
    ],
  },
};

export function Footer({ settings }: FooterProps) {
  const [policyModal, setPolicyModal] = useState<PolicyKey>(null);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";
  const policies = isEn ? POLICIES_EN : POLICIES_VI;

  const footerDesc = isEn
    ? "3KNapGame is a trusted multi-game top-up and boosting platform for gamers. Transparent pricing, safe official processing, strict account security, and dedicated daily 1-on-1 support."
    : settings.footerDescription;

  const supportHours = isEn ? "08:00 – 02:00 daily" : settings.supportHours;

  return (
    <footer className="relative z-10 mt-20 border-t border-white/10 bg-[#0C0D14]/92 sm:mt-24">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-9 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="group inline-flex items-center gap-2.5">
              <div className="h-10 w-10 overflow-hidden rounded-xl border border-[#C084FC]/60 bg-[#120D24] shadow-[0_0_20px_rgba(139,92,246,0.45)] transition-transform duration-200 group-hover:scale-105">
                <img
                  src="/images/brand-hsin-chibi.png"
                  alt="3KNapGame Chibi Hsin"
                  width={40}
                  height={40}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="font-tech text-xl font-bold tracking-tight text-white">
                3K<span className="text-[#C084FC]">NapGame</span>
              </span>
            </Link>
            <p className="text-sm font-normal leading-relaxed text-[#A5A0B8]">
              {footerDesc}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#17132F]/80 px-3 py-1.5 text-xs font-medium text-[#C084FC]">
              <Clock className="h-3.5 w-3.5" />
              {isEn ? "Support:" : "Hỗ trợ:"} {supportHours}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading mb-4 text-sm font-semibold text-white">
              {isEn ? "Top-up price list" : "Bảng giá nạp game"}
            </h3>
            <ul className="space-y-2.5 text-sm font-normal text-[#A5A0B8]">
              <li>
                <Link href="/games" className="transition hover:text-[#C084FC]">
                  {isEn ? "All 26 games" : "Tất cả 26 tựa game"}
                </Link>
              </li>
              <li>
                <Link
                  href="/games?type=LOGIN"
                  className="transition hover:text-[#C084FC]"
                >
                  {isEn ? "Official LOGIN top-up" : "Nạp LOGIN chính hãng"}
                </Link>
              </li>
              <li>
                <Link
                  href="/games?type=UID"
                  className="transition hover:text-[#C084FC]"
                >
                  {isEn ? "Instant UID top-up" : "Nạp UID siêu tốc"}
                </Link>
              </li>
              <li>
                <Link
                  href="/games/wuthering-waves"
                  className="transition hover:text-[#C084FC]"
                >
                  Wuthering Waves
                </Link>
              </li>
              <li>
                <Link
                  href="/games/genshin-impact"
                  className="transition hover:text-[#C084FC]"
                >
                  Genshin Impact
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact Links */}
          <div>
            <h3 className="font-heading mb-4 text-sm font-semibold text-white">
              {isEn ? "Contact 3K directly" : "Liên hệ trực tiếp 3K"}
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
                          ? `TikTok UID: ${CONTACT_3K.tiktokUid}`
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
              {isEn ? "Guides & policies" : "Hướng dẫn & chính sách"}
            </h3>
            <ul className="space-y-2.5 text-sm font-normal text-[#A5A0B8]">
              <li>
                <Link href="/cart" className="transition hover:text-[#C084FC]">
                  {isEn
                    ? "Cart & screenshot order for 3K"
                    : "Giỏ hàng & chụp đơn gửi 3K"}
                </Link>
              </li>
              <li>
                <Link
                  href="/cay-thue"
                  className="transition hover:text-[#C084FC]"
                >
                  {isEn ? "Game boosting price sheet" : "Bảng giá cày thuê game"}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal("terms")}
                  className="transition hover:text-[#C084FC]"
                >
                  {isEn ? "How to order" : "Hướng dẫn đặt nạp"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal("privacy")}
                  className="transition hover:text-[#C084FC]"
                >
                  {isEn ? "Privacy policy" : "Chính sách bảo mật"}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal("refund")}
                  className="transition hover:text-[#C084FC]"
                >
                  {isEn ? "Refund policy" : "Chính sách hoàn tiền"}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-[#A5A0B8] sm:mt-12 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} 3KNapGame · 3K Gaming Services. All rights
            reserved.
          </p>
          <p className="text-[#A5A0B8]/80">
            {isEn
              ? "3KNapGame Edition · Reference top-up prices in Vietnamese Dong (VND)"
              : "Space Fantasy Purple Edition · Bảng giá tham khảo bằng Việt Nam Đồng (VND)"}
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
                className="k3-press rounded-lg p-1.5 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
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
