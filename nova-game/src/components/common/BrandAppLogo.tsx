import { withBasePath } from "@/lib/asset";

export type BrandKey =
  | "ZALO"
  | "FACEBOOK"
  | "DISCORD"
  | "TIKTOK"
  | "YOUTUBE";

const BRAND_SRC: Record<BrandKey, { src: string; alt: string }> = {
  ZALO: { src: "/images/brands/zalo.png", alt: "Zalo" },
  FACEBOOK: { src: "/images/brands/facebook.png", alt: "Facebook" },
  DISCORD: { src: "/images/brands/discord.png", alt: "Discord" },
  TIKTOK: { src: "/images/brands/tiktok.png", alt: "TikTok" },
  YOUTUBE: { src: "/images/brands/youtube.png", alt: "YouTube" },
};

interface BrandAppLogoProps {
  brand: BrandKey;
  size?: number;
  className?: string;
}

export function BrandAppLogo({
  brand,
  size = 18,
  className = "",
}: BrandAppLogoProps) {
  const { src, alt } = BRAND_SRC[brand];
  return (
    <img
      src={withBasePath(src)}
      alt={alt}
      width={size}
      height={size}
      decoding="async"
      className={`shrink-0 rounded-[5px] object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
