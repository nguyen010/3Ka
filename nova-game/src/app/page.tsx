import { getLiveDb, getResolvedGames } from "@/lib/database/store";
import { OwnerProfileAndDonation } from "@/components/profile/OwnerProfileAndDonation";
import { SocialChannelsSection } from "@/components/profile/SocialChannelsSection";
import { GameDirectorySection } from "@/components/home/GameDirectorySection";
import { PriceNoticeBanner } from "@/components/common/PriceNoticeBanner";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function HomePage() {
  const db = await getLiveDb();
  const activeGames = getResolvedGames(db).filter((g) => g.isActive);
  const loginGames = activeGames.filter((g) => g.topUpType === "LOGIN");
  const uidGames = activeGames.filter((g) => g.topUpType === "UID");

  return (
    <div>
      {/* Top Section: Owner Profile – 3K & Donation QR */}
      <OwnerProfileAndDonation settings={db.settings} />

      {/* Dedicated Bar: Official Social Channels with Real Avatars */}
      <SocialChannelsSection settings={db.settings} />

      {/* Prominent Price Disclaimer Notice */}
      <div className="mx-auto max-w-7xl px-4 pb-2 sm:px-6 lg:px-8">
        <PriceNoticeBanner />
      </div>

      {/* NẠP GAME: Phân chia rõ NẠP LOGIN + NẠP UID */}
      <GameDirectorySection
        loginGames={loginGames}
        uidGames={uidGames}
        categories={db.gameCategories.filter((c) => c.isActive)}
      />
    </div>
  );
}
