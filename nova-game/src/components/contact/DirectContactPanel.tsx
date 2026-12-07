"use client";

import { useState } from "react";
import { Camera, Check, Copy, ExternalLink, MessageCircle } from "lucide-react";
import { CONTACT_3K, formatCartOrderText } from "@/config/contact";
import { useAuthStore } from "@/hooks/useAuthStore";
import { BrandAppLogo } from "@/components/common/BrandAppLogo";
import { localizeProductName, localizeStoredGameName } from "@/lib/i18n";
import type { CartItemClient } from "@/types";

interface DirectContactPanelProps {
  items?: CartItemClient[];
  totalVnd?: number;
  compact?: boolean;
}

export function ZaloBrandBadge() {
  return <BrandAppLogo brand="ZALO" size={18} />;
}

export function FacebookBrandIcon() {
  return <BrandAppLogo brand="FACEBOOK" size={18} />;
}

export function DiscordBrandIcon() {
  return <BrandAppLogo brand="DISCORD" size={18} />;
}

export function TikTokBrandIcon() {
  return <BrandAppLogo brand="TIKTOK" size={18} />;
}

export function DirectContactPanel({
  items = [],
  totalVnd = 0,
  compact = false,
}: DirectContactPanelProps) {
  const pushToast = useAuthStore((s) => s.pushToast);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = (key: string, text: string, title: string, desc: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    pushToast({ title, description: desc, variant: "success" });
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const localizedItems = items.map((it) => ({
    ...it,
    gameName: localizeStoredGameName(it.gameName, language),
    productName: localizeProductName(it.productName, language),
  }));

  return (
    <div className="space-y-2.5">
      {/* Copy Order List Button when cart has items */}
      {items.length > 0 && (
        <button
          type="button"
          onClick={() =>
            copyText(
              "order",
              formatCartOrderText(localizedItems, totalVnd, language),
              isEn ? "Order list copied" : "Đã sao chép danh sách đơn",
              isEn
                ? "Paste or send a screenshot to 3K via Zalo / Facebook / Discord / TikTok!"
                : "Bạn chỉ cần dán hoặc chụp ảnh gửi qua Zalo / Facebook / Discord / TikTok cho 3K!"
            )
          }
          className="k3-btn-primary flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold whitespace-nowrap"
        >
          {copiedKey === "order" ? (
            <>
              <Check className="h-4 w-4 shrink-0 text-emerald-200" />
              {isEn ? "Order list copied!" : "Đã sao chép danh sách đơn!"}
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" />
              {isEn ? "Copy order list" : "Sao chép danh sách đơn"}
            </>
          )}
        </button>
      )}

      {/* Screenshot / Direct Contact Box */}
      <div className="rounded-2xl border border-[#8B5CF6]/35 bg-[#0F0D22]/68 p-3 backdrop-blur-sm">
        <div className="font-heading flex items-center gap-1.5 text-xs font-semibold text-white">
          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#C084FC]" />
          <span>
            {isEn
              ? "Contact 3K to order & get bank info"
              : "Liên hệ 3K đặt nạp & nhận STK"}
          </span>
        </div>
        <p className="mt-1 flex items-start gap-1.5 text-[11px] font-normal leading-relaxed text-[#A5A0B8]">
          <Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EC4899]" />
          {isEn ? (
            <span>
              This site is for price browsing only. Please{" "}
              <strong className="font-medium text-white">screenshot your cart</strong> or{" "}
              <strong className="font-medium text-white">copy your order</strong> and send it
              to 3K to{" "}
              <strong className="font-medium text-amber-300">
                confirm the latest price
              </strong>{" "}
              &amp; receive transfer info:
            </span>
          ) : (
            <span>
              Web chỉ để xem giá. Hãy{" "}
              <strong className="font-medium text-white">chụp giỏ hàng</strong> hoặc{" "}
              <strong className="font-medium text-white">sao chép đơn</strong> gửi 3K để{" "}
              <strong className="font-medium text-amber-300">
                xác nhận lại giá mới nhất
              </strong>{" "}
              &amp; nhận thông tin chuyển khoản:
            </span>
          )}
        </p>

        <div className={`mt-2.5 space-y-1.5 ${compact ? "text-xs" : "text-sm"}`}>
          {/* Zalo */}
          <div className="k3-press flex items-center justify-between gap-1.5 rounded-xl border border-[#0068FF]/40 bg-[#0068FF]/12 px-2.5 py-2 hover:border-[#0068FF]/80">
            <a
              href={CONTACT_3K.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 flex-1 items-center gap-2 text-white"
            >
              <BrandAppLogo brand="ZALO" size={18} />
              <span className="whitespace-nowrap text-xs font-medium">
                Zalo: <span className="font-tech font-semibold text-sky-300">{CONTACT_3K.zaloPhone}</span>
              </span>
            </a>
            <button
              type="button"
              onClick={() =>
                copyText(
                  "zalo",
                  CONTACT_3K.zaloPhone,
                  isEn ? "Zalo number copied" : "Đã sao chép SĐT Zalo",
                  `Zalo 3K: ${CONTACT_3K.zaloPhone}`
                )
              }
              className="k3-press flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#0068FF]/25 text-sky-200 hover:bg-[#0068FF] hover:text-white"
              title={
                isEn
                  ? `Copy Zalo number ${CONTACT_3K.zaloPhone}`
                  : `Sao chép số Zalo ${CONTACT_3K.zaloPhone}`
              }
              aria-label={isEn ? "Copy Zalo number" : "Sao chép số Zalo"}
            >
              {copiedKey === "zalo" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Facebook */}
          <a
            href={CONTACT_3K.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-press flex items-center justify-between gap-2 rounded-xl border border-[#1877F2]/40 bg-[#1877F2]/12 px-2.5 py-2 text-xs font-medium text-white hover:border-[#1877F2]/80 hover:bg-[#1877F2]/22"
          >
            <span className="flex min-w-0 items-center gap-2">
              <BrandAppLogo brand="FACEBOOK" size={18} />
              <span className="whitespace-nowrap">Facebook</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
          </a>

          {/* Page */}
          <a
            href={CONTACT_3K.facebookPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-press flex items-center justify-between gap-2 rounded-xl border border-[#0084FF]/40 bg-[#0084FF]/12 px-2.5 py-2 text-xs font-medium text-white hover:border-[#0084FF]/80 hover:bg-[#0084FF]/22"
          >
            <span className="flex min-w-0 items-center gap-2">
              <BrandAppLogo brand="FACEBOOK_PAGE" size={18} />
              <span className="whitespace-nowrap">Page 3K</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
          </a>

          {/* Instagram */}
          <a
            href={CONTACT_3K.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-press flex items-center justify-between gap-2 rounded-xl border border-[#E1306C]/40 bg-[#E1306C]/12 px-2.5 py-2 text-xs font-medium text-white hover:border-[#E1306C]/80 hover:bg-[#E1306C]/22"
          >
            <span className="flex min-w-0 items-center gap-2">
              <BrandAppLogo brand="INSTAGRAM" size={18} />
              <span className="whitespace-nowrap">Instagram: {CONTACT_3K.instagramHandle}</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
          </a>

          {/* Discord Server */}
          <a
            href={CONTACT_3K.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-press flex items-center justify-between gap-2 rounded-xl border border-[#5865F2]/40 bg-[#5865F2]/14 px-2.5 py-2 text-xs font-medium text-white hover:border-[#5865F2]/80 hover:bg-[#5865F2]/25"
          >
            <span className="flex min-w-0 items-center gap-2">
              <BrandAppLogo brand="DISCORD" size={18} />
              <span className="whitespace-nowrap">Discord Server 3K</span>
            </span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
          </a>

          {/* TikTok UID */}
          <div className="k3-press flex items-center justify-between gap-1.5 rounded-xl border border-[#FF0050]/35 bg-[#FF0050]/10 px-2.5 py-2 hover:border-[#FF0050]/75">
            <a
              href={CONTACT_3K.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 flex-1 items-center gap-2 text-white"
            >
              <BrandAppLogo brand="TIKTOK" size={18} />
              <span className="whitespace-nowrap text-xs font-medium">
                TikTok:{" "}
                <span className="font-tech font-semibold text-pink-300">{CONTACT_3K.tiktokUid}</span>
              </span>
            </a>
            <button
              type="button"
              onClick={() =>
                copyText(
                  "tiktok",
                  CONTACT_3K.tiktokUid,
                  isEn ? "TikTok UID copied" : "Đã sao chép UID TikTok",
                  `TikTok UID: ${CONTACT_3K.tiktokUid}`
                )
              }
              className="k3-press flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FF0050]/20 text-pink-200 hover:bg-[#FF0050] hover:text-white"
              title={
                isEn
                  ? `Copy TikTok UID ${CONTACT_3K.tiktokUid}`
                  : `Sao chép UID TikTok ${CONTACT_3K.tiktokUid}`
              }
              aria-label={isEn ? "Copy TikTok UID" : "Sao chép UID TikTok"}
            >
              {copiedKey === "tiktok" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
