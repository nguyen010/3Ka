import Link from "next/link";
import {
  ArrowRight,
  Compass,
  ShieldCheck,
  Sparkles,
  Zap,
  CheckCircle2,
} from "lucide-react";
import type { SiteSettings } from "@/types";

interface HeroBannerProps {
  settings: SiteSettings;
  totalGames: number;
}

export function HeroBanner({ settings, totalGames }: HeroBannerProps) {
  return (
    <section
      className="relative overflow-hidden border-b border-[#8B5CF6]/15 pt-8 pb-16 sm:pt-12 sm:pb-20 lg:pt-14 lg:pb-24"
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 72% 42%, rgba(139,92,246,0.2), transparent 68%), radial-gradient(ellipse 50% 45% at 15% 25%, rgba(236,72,153,0.1), transparent 65%)",
      }}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Content */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A855F7]/40 bg-[#17132F] px-4 py-1.5 text-xs font-bold tracking-wide text-[#C084FC]">
              <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" />
              NỀN TẢNG NẠP GAME SPACE FANTASY · {totalGames}+ TỰA GAME
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              <span className="k3-text-gradient">{settings.heroTitle}</span>
            </h1>

            <p className="mt-4 text-lg font-bold text-[#E9D5FF] sm:text-xl">
              {settings.heroTagline}
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A5A0B8] sm:text-base">
              {settings.heroDescription}
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/games/wuthering-waves"
                className="k3-btn-primary inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-extrabold sm:text-base"
              >
                <Zap className="h-4 w-4" />
                Nạp game ngay
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/games"
                className="k3-btn-secondary inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold sm:text-base"
              >
                <Compass className="h-4 w-4 text-[#C084FC]" />
                Khám phá game
              </Link>
            </div>

            {/* Trust Stats Row */}
            <div className="mt-10 grid grid-cols-3 gap-3 sm:max-w-lg">
              <div className="k3-glass rounded-2xl p-3.5">
                <p className="text-xl font-extrabold text-white sm:text-2xl">
                  30K+
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#A5A0B8]">
                  Đơn hoàn thành
                </p>
              </div>
              <div className="k3-glass rounded-2xl p-3.5">
                <p className="text-xl font-extrabold text-[#C084FC] sm:text-2xl">
                  4.9★
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#A5A0B8]">
                  Đánh giá cộng đồng
                </p>
              </div>
              <div className="k3-glass rounded-2xl p-3.5">
                <p className="text-xl font-extrabold text-[#22C55E] sm:text-2xl">
                  100%
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#A5A0B8]">
                  Chính hãng & Bill
                </p>
              </div>
            </div>
          </div>

          {/* Right Cosmic Artwork Composition (zero blur filters!) */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-[28px] border border-[#A855F7]/45 bg-[#100D25] shadow-[0_20px_56px_-18px_rgba(139,92,246,0.45)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={settings.heroBannerUrl}
                  alt="3KNapGame Space Fantasy Illustration"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080817]/90 via-transparent to-[#080817]/20" />

                {/* Status Pill Top-Right */}
                <div className="absolute top-4 right-4 hidden items-center gap-2 rounded-2xl border border-[#C084FC]/40 bg-[#100D25]/92 px-3.5 py-2 sm:flex">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
                  <span className="text-xs font-bold text-white">
                    Hệ thống xử lý 24/7
                  </span>
                </div>

                {/* Bottom Overlay Highlight Card */}
                <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0A081A]/92 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899]">
                      <ShieldCheck className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white sm:text-sm">
                        Bảo mật tài khoản tuyệt đối
                      </p>
                      <p className="text-[11px] text-[#A5A0B8]">
                        Không lưu mật khẩu plaintext · Đủ ưu đãi x2 lần đầu
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-full bg-[#22C55E]/15 px-3 py-1 text-[11px] font-bold text-[#22C55E]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    3K Verified
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
