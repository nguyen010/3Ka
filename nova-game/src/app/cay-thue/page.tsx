import type { Metadata } from "next";
import { getDb } from "@/lib/database/store";
import { CayThueClient } from "@/components/cay-thue/CayThueClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cày Thuê Game – Chạy Map & Sự Kiện",
  description:
    "Dịch vụ cày thuê game, chạy map 100%, cày sự kiện thủ công an toàn bởi 3K Gaming Services.",
};

export default function CayThuePage() {
  const db = getDb();
  const fb =
    db.settings.socialLinks.find((s) => s.platform === "FACEBOOK")?.url ||
    "https://www.facebook.com/athoang.663155/";
  const dc =
    db.settings.socialLinks.find((s) => s.platform === "DISCORD")?.url ||
    "https://discord.gg/q6vT3jFNKu";

  return <CayThueClient facebookUrl={fb} discordUrl={dc} />;
}
