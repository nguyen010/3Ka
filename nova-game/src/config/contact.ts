import type { CartItemClient } from "@/types";
import { formatVnd } from "@/lib/format";

export const CONTACT_3K = {
  zaloPhone: "0914345789",
  zaloUrl: "https://zalo.me/0914345789",
  facebookUrl: "https://www.facebook.com/athoang.663155/",
  facebookPageUrl: "https://www.facebook.com/profile.php?id=61597318140201",
  discordUrl: "https://discord.gg/q6vT3jFNKu",
  tiktokUid: "3k_Neh",
  tiktokUrl: "https://www.tiktok.com/@3k_neh",
  youtubeUrl: "https://www.youtube.com/@3Kneh",
  instagramHandle: "3k_neh0123",
  instagramUrl: "https://www.instagram.com/3k_neh0123/",
} as const;

export function formatCartOrderText(
  items: CartItemClient[],
  totalVnd: number,
  lang: "vi" | "en" = "vi"
): string {
  const header =
    lang === "en"
      ? "Hi 3K, I would like to top up the following packs:"
      : "Xin chào 3K, mình muốn nạp các gói sau:";
  const totalLabel = lang === "en" ? "Total" : "Tổng cộng";
  const lines = [
    header,
    ...items.map(
      (item) =>
        `• ${item.gameName} — ${item.productName} x${item.quantity}: ${
          item.unitPriceVnd > 0
            ? formatVnd(item.unitPriceVnd * item.quantity)
            : lang === "en"
              ? "Contact 3K for price"
              : "Liên hệ báo giá"
        }`
    ),
    `${totalLabel}: ${formatVnd(totalVnd)}`,
  ];
  return lines.join("\n");
}
