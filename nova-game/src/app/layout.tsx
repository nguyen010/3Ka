import type { Metadata } from "next";
import "./globals.css";
import { CosmicBackdrop } from "@/components/layout/CosmicBackdrop";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/layout/Footer";
import { ToastViewport } from "@/components/layout/ToastViewport";
import { MobileCartDrawer } from "@/components/cart/MobileCartDrawer";
import { getDb, getResolvedGames } from "@/lib/database/store";

export const metadata: Metadata = {
  title: {
    default: "3K Game | Nền tảng nạp đa tựa game chuyên nghiệp",
    template: "%s | 3K Game",
  },
  description:
    "Nạp game nhanh chóng, an toàn và giá tốt nhất. Hỗ trợ Wuthering Waves, Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, PGR, NIKKE qua LOGIN & UID chính hãng bởi 3K Gaming Services.",
  keywords: [
    "3K Game",
    "nạp game",
    "nạp Wuthering Waves",
    "nạp Genshin Impact",
    "nạp Honkai Star Rail",
    "nạp Zenless Zone Zero",
    "3K Gaming Services",
  ],
  openGraph: {
    title: "3K Game – Nạp game nhanh chóng, An toàn, Giá tốt nhất",
    description:
      "Nền tảng nạp đa tựa game Space Fantasy Purple dành cho cộng đồng game thủ Việt.",
    type: "website",
    locale: "vi_VN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const db = getDb();

  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#0A0B12] text-white antialiased selection:bg-[#8B5CF6]/40 selection:text-white">
        <CosmicBackdrop />
        <div className="relative z-10 flex min-h-screen flex-col">
          <Header
            games={getResolvedGames(db).filter((g) => g.isActive)}
            announcementText={db.settings.announcementText}
          />
          <main className="flex-1">{children}</main>
          <Footer settings={db.settings} />
        </div>
        <MobileCartDrawer />
        <ToastViewport />
      </body>
    </html>
  );
}
