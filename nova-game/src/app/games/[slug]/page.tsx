import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getLiveGameWithDetailsBySlug } from "@/lib/database/store";
import { GameDetailClient } from "@/components/games/GameDetailClient";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = await getLiveGameWithDetailsBySlug(slug);
  if (!game) {
    return { title: "Không tìm thấy tựa game" };
  }
  const label = game.name.includes(`(${game.topUpType}`)
    ? game.name
    : `${game.name} (${game.topUpType})`;
  return {
    title: `Nạp ${label}`,
    description: game.shortDescription,
  };
}

export default async function GameDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const game = await getLiveGameWithDetailsBySlug(slug);
  if (!game) {
    notFound();
  }
  return <GameDetailClient game={game} />;
}
