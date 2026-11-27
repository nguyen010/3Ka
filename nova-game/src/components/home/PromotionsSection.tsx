"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, Copy, Check, Tag } from "lucide-react";
import { useState } from "react";
import { formatDateVi } from "@/lib/format";
import { useAuthStore } from "@/hooks/useAuthStore";
import type { Promotion } from "@/types";

interface PromotionsSectionProps {
  promotions: Promotion[];
}

export function PromotionsSection({ promotions }: PromotionsSectionProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const pushToast = useAuthStore((s) => s.pushToast);

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    pushToast({
      title: `Đã sao chép mã ${code}`,
      description:
        "Dán mã này tại Giỏ hàng hoặc trang Thanh toán để nhận ưu đãi!",
      variant: "success",
    });
    setTimeout(() => setCopiedCode(null), 2200);
  };

  if (promotions.length === 0) return null;

  return (
    <section
      id="promotions"
      className="k3-section-perf mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold tracking-[0.22em] text-[#EC4899] uppercase">
            ✦ Cosmic Deals & Voucher
          </span>
          <h2 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
            Khuyến Mãi & Mã Giảm Giá Nổi Bật
          </h2>
        </div>
        <Link
          href="/games"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C084FC] transition-colors hover:text-white"
        >
          Dùng mã ngay
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {promotions.map((promo, idx) => (
          <div
            key={promo.id}
            className={`k3-glass k3-glass-hover group relative flex flex-col overflow-hidden rounded-3xl ${
              idx === 0 ? "border-[#EC4899]/35" : ""
            }`}
          >
            {/* Background Artwork */}
            <div className="relative h-36 overflow-hidden bg-[#100D25]">
              <img
                src={promo.bannerUrl || "/images/promo-nebula.jpg"}
                alt={promo.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#17132F] via-[#17132F]/45 to-transparent" />
              <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                <span className="rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] px-3 py-1 text-[11px] font-extrabold tracking-wider text-white uppercase">
                  {promo.badge}
                </span>
              </div>
              <div className="absolute right-3.5 bottom-3 flex items-center gap-1 rounded-full bg-[#080817]/90 px-2.5 py-1 text-[11px] font-medium text-[#E2DCF7]">
                <CalendarClock className="h-3.5 w-3.5 text-[#FBBF24]" />
                HSD: {formatDateVi(promo.expiresAt)}
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg font-bold leading-snug text-white">
                {promo.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A5A0B8]">
                {promo.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                {promo.couponCode ? (
                  <button
                    type="button"
                    onClick={() => handleCopy(promo.couponCode!)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#C084FC]/60 bg-[#8B5CF6]/15 px-3 py-2 text-xs font-extrabold tracking-wider text-[#E9D5FF] transition-colors hover:bg-[#8B5CF6]/25"
                  >
                    <Tag className="h-3.5 w-3.5 text-[#EC4899]" />
                    {promo.couponCode}
                    {copiedCode === promo.couponCode ? (
                      <Check className="h-3.5 w-3.5 text-[#22C55E]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 opacity-75" />
                    )}
                  </button>
                ) : (
                  <span />
                )}

                <Link
                  href={promo.ctaHref}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#8B5CF6]"
                >
                  {promo.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
