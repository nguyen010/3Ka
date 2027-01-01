import type { Metadata } from "next";
import { getLiveDb } from "@/lib/database/store";
import { CayThueClient } from "@/components/cay-thue/CayThueClient";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: "Cày Thuê Game – Chạy Map & Sự Kiện",
  description:
    "Dịch vụ cày thuê game, chạy map 100%, cày sự kiện thủ công an toàn bởi 3K Gaming Services.",
};

export default async function CayThuePage() {
  const db = await getLiveDb();
  const fb =
    db.settings.socialLinks.find((s) => s.platform === "FACEBOOK")?.url ||
    "https://www.facebook.com/athoang.663155/";
  const dc =
    db.settings.socialLinks.find((s) => s.platform === "DISCORD")?.url ||
    "https://discord.gg/q6vT3jFNKu";

  return <CayThueClient facebookUrl={fb} discordUrl={dc} />;
}
