import { getLiveDb } from "@/lib/database/store";
import { PersonalIntroHub } from "@/components/profile/PersonalIntroHub";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function HomePage() {
  const db = await getLiveDb();

  return <PersonalIntroHub settings={db.settings} />;
}
