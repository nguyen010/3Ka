import type { MetadataRoute } from "next";
import { getDb } from "@/lib/database/store";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const db = getDb();
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://3knapgame.vercel.app";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${baseUrl}/games`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/cay-thue`, lastModified: new Date(), priority: 0.85 },
    { url: `${baseUrl}/cart`, lastModified: new Date(), priority: 0.6 },
    { url: `${baseUrl}/checkout`, lastModified: new Date(), priority: 0.6 },
    { url: `${baseUrl}/account`, lastModified: new Date(), priority: 0.5 },
  ];

  const gameRoutes: MetadataRoute.Sitemap = db.games
    .filter((g) => g.isActive)
    .map((g) => ({
      url: `${baseUrl}/games/${g.slug}`,
      lastModified: new Date(),
      priority: 0.85,
    }));

  return [...staticRoutes, ...gameRoutes];
}
