import { getDb, getResolvedGames } from "@/lib/database/store";
import { OwnerProfileAndDonation } from "@/components/profile/OwnerProfileAndDonation";
import { GameDirectorySection } from "@/components/home/GameDirectorySection";
import { PriceNoticeBanner } from "@/components/common/PriceNoticeBanner";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = getDb();
  const activeGames = getResolvedGames(db).filter((g) => g.isActive);
  const loginGames = activeGames.filter((g) => g.topUpType === "LOGIN");
  const uidGames = activeGames.filter((g) => g.topUpType === "UID");

  return (
    <div>
      {/* Top Section: Owner Profile – 3K & Donation QR */}
      <OwnerProfileAndDonation settings={db.settings} />

      {/* Prominent Price Disclaimer Notice */}
      <div className="mx-auto max-w-7xl px-4 pb-2 sm:px-6 lg:px-8">
        <PriceNoticeBanner />
      </div>

      {/* NẠP GAME: Phân chia rõ NẠP LOGIN (18 game) + NẠP UID (6 game) */}
      <GameDirectorySection loginGames={loginGames} uidGames={uidGames} />
    </div>
  );
}
