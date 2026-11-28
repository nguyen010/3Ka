import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDb, getGameWithDetailsBySlug } from "@/lib/database/store";
import { GameDetailClient } from "@/components/games/GameDetailClient";

export function generateStaticParams() {
  const db = getDb();
  return db.games
    .filter((g) => g.isActive)
    .map((g) => ({ slug: g.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameWithDetailsBySlug(slug);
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
  const game = getGameWithDetailsBySlug(slug);
  if (!game) {
    notFound();
  }
  return <GameDetailClient game={game} />;
}
