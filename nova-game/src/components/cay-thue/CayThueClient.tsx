"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { CONTACT_3K } from "@/config/contact";
import { BrandAppLogo } from "@/components/common/BrandAppLogo";
import { BoostingSection } from "@/components/cay-thue/BoostingSection";
import { useAuthStore } from "@/hooks/useAuthStore";

interface CayThueClientProps {
  facebookUrl: string;
  discordUrl: string;
}

export function CayThueClient({ facebookUrl, discordUrl }: CayThueClientProps) {
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#101119]/85 px-3.5 py-2 text-xs font-medium text-slate-100 hover:border-[#C084FC]/60 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {isEn ? "Back to 3K profile" : "Quay lại trang giới thiệu 3K"}
        </Link>

        <div className="flex flex-wrap gap-2">
          <a
            href={CONTACT_3K.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-[#0068FF]/45 bg-[#0068FF]/15 px-3 py-1.5 text-xs font-medium text-white hover:border-[#0068FF] hover:bg-[#0068FF]/28"
          >
            <BrandAppLogo brand="ZALO" size={16} />
            <span>Zalo: {CONTACT_3K.zaloPhone}</span>
            <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
          </a>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-[#1877F2]/45 bg-[#1877F2]/15 px-3 py-1.5 text-xs font-medium text-white hover:border-[#1877F2] hover:bg-[#1877F2]/28"
          >
            <BrandAppLogo brand="FACEBOOK" size={16} />
            <span>Facebook</span>
            <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
          </a>
          <a
            href={discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-[#5865F2]/45 bg-[#5865F2]/15 px-3 py-1.5 text-xs font-medium text-white hover:border-[#5865F2] hover:bg-[#5865F2]/28"
          >
            <BrandAppLogo brand="DISCORD" size={16} />
            <span>Discord</span>
            <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
          </a>
        </div>
      </div>

      <BoostingSection headingTag="h1" />
    </div>
  );
}
