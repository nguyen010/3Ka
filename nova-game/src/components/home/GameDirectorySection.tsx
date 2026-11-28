"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flame, Loader2, Pencil, Plus, Sparkles, Trash2, X } from "lucide-react";
import type { Game, GameCategory } from "@/types";
import { useAuthStore } from "@/hooks/useAuthStore";
import { localizeGameName } from "@/lib/i18n";
import { GameAdminModal } from "@/components/admin/GameAdminModal";

interface GameDirectorySectionProps {
  loginGames: Game[];
  uidGames: Game[];
  categories?: GameCategory[];
}

function GameIconTile({
  game,
  lang,
  isAdminEdit,
  onEdit,
  onDelete,
}: {
  game: Game;
  lang: "vi" | "en";
  isAdminEdit: boolean;
  onEdit: (game: Game) => void;
  onDelete: (game: Game) => void;
}) {
  const displayName = localizeGameName(game, lang);
  return (
    <div className="group relative">
      <Link
        href={`/games/${game.slug}`}
        className="k3-card-perf flex flex-col items-center rounded-2xl p-2 text-center transition-[transform,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[#8B5CF6]/12 sm:p-2.5"
      >
        <div className="relative h-[72px] w-[72px] overflow-hidden rounded-2xl border-2 border-[#8B5CF6]/35 bg-[#0D0A20] shadow-[0_6px_18px_-6px_rgba(8,8,23,0.9)] transition-colors duration-150 group-hover:border-[#C084FC] sm:h-[82px] sm:w-[82px]">
          <img
            src={game.iconUrl}
            alt={displayName}
            width={82}
            height={82}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
        <span className="mt-2 line-clamp-2 text-xs font-medium leading-snug text-[#E2DCF7] transition-colors group-hover:text-white sm:mt-2.5 sm:text-[13px]">
          {displayName}
        </span>
      </Link>

      {isAdminEdit && (
        <div className="absolute top-1 right-1 z-20 flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(game);
            }}
            className="k3-press flex h-6 w-6 items-center justify-center rounded-lg border border-[#A855F7]/65 bg-[#181234]/95 text-[#E9D5FF] shadow hover:bg-[#8B5CF6] hover:text-white"
            aria-label={`Sửa ${game.name}`}
            title="Sửa thông tin game"
          >
            <Pencil className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(game);
            }}
            className="k3-press flex h-6 w-6 items-center justify-center rounded-lg border border-rose-500/50 bg-[#251020]/95 text-rose-300 shadow hover:bg-rose-500 hover:text-white"
            aria-label={`Xóa ${game.name}`}
            title="Xóa game"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

export function GameDirectorySection({
  loginGames: initialLoginGames,
  uidGames: initialUidGames,
  categories = [],
}: GameDirectorySectionProps) {
  const router = useRouter();
  const language = useAuthStore((s) => s.language);
  const user = useAuthStore((s) => s.user);
  const adminEditMode = useAuthStore((s) => s.adminEditMode);
  const pushToast = useAuthStore((s) => s.pushToast);

  const isEn = language === "en";
  const isAdminEdit = user?.role === "ADMIN" && adminEditMode;

  const [games, setGames] = useState<Game[]>([
    ...initialLoginGames,
    ...initialUidGames,
  ]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [deletingGame, setDeletingGame] = useState<Game | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);

  useEffect(() => {
    setGames([...initialLoginGames, ...initialUidGames]);
  }, [initialLoginGames, initialUidGames]);

  const loginGames = games.filter((g) => g.topUpType === "LOGIN");
  const uidGames = games.filter((g) => g.topUpType === "UID");

  const handleSavedGame = (saved: Game, isNew: boolean) => {
    setGames((prev) => {
      if (isNew) return [...prev, saved];
      return prev.map((g) => (g.id === saved.id ? saved : g));
    });
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    if (!deletingGame) return;
    setDeletingBusy(true);
    try {
      const res = await fetch(`/api/admin/games?id=${deletingGame.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        pushToast({
          title: "Không thể xóa game",
          description: json.error,
          variant: "error",
        });
        return;
      }
      setGames((prev) => prev.filter((g) => g.id !== deletingGame.id));
      pushToast({ title: `Đã xóa: ${deletingGame.name}`, variant: "info" });
      setDeletingGame(null);
      router.refresh();
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <section
      id="nap-game"
      className="relative mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
    >
      {/* Main Section Title */}
      <div className="mb-8 text-center sm:mb-10">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <h2 className="font-tech text-2xl font-bold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-3xl">
            {isEn ? "Game top-up" : "Nạp game"}
          </h2>
          {isAdminEdit && (
            <button
              type="button"
              onClick={() => {
                setEditingGame(null);
                setModalOpen(true);
              }}
              className="k3-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>Thêm game mới</span>
            </button>
          )}
        </div>
        <div className="mx-auto mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#EC4899]" />
      </div>

      <div className="space-y-10 sm:space-y-12">
        {/* BLOCK 1: LOGIN TOP-UP */}
        <div>
          <div className="mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <h3 className="font-heading flex flex-wrap items-center gap-1.5 text-base font-semibold text-white sm:gap-2 sm:text-xl">
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
              <span>
                {isEn
                  ? "Most popular top-up games"
                  : "Các tựa game hot được săn đón nhiều nhất"}
              </span>
            </h3>
            <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-amber-200/95 sm:items-center sm:text-sm">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:mt-0" />
              <span>
                {isEn
                  ? `LOGIN top-up at better rates than UID — processed via official channels (${loginGames.length} games)`
                  : `Nạp LOGIN tiết kiệm hơn UID — xử lý qua nhà phát hành chính thức (${loginGames.length} tựa game)`}
              </span>
            </p>
          </div>

          <div className="k3-glass rounded-3xl p-3.5 sm:p-6">
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-5 md:grid-cols-4 lg:grid-cols-7">
              {loginGames.map((game) => (
                <GameIconTile
                  key={game.id}
                  game={game}
                  lang={language}
                  isAdminEdit={isAdminEdit}
                  onEdit={(g) => {
                    setEditingGame(g);
                    setModalOpen(true);
                  }}
                  onDelete={(g) => setDeletingGame(g)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* BLOCK 2: UID TOP-UP */}
        <div>
          <div className="mb-4 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <h3 className="font-heading flex flex-wrap items-center gap-1.5 text-base font-semibold text-white sm:gap-2 sm:text-xl">
              <Flame className="h-4 w-4 shrink-0 text-amber-400 sm:h-5 sm:w-5" />
              <span>
                {isEn
                  ? "Instant UID top-up games"
                  : "Các tựa game nạp UID siêu tốc"}
              </span>
            </h3>
            <p className="mt-1 flex items-start gap-1.5 text-xs font-medium text-pink-200/95 sm:items-center sm:text-sm">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FBBF24] sm:mt-0" />
              <span>
                {isEn
                  ? `Instant 1s UID top-up — processed via official channels (${uidGames.length} games)`
                  : `Nạp UID tốc độ 1 giây — xử lý qua nhà phát hành chính thức (${uidGames.length} tựa game)`}
              </span>
            </p>
          </div>

          <div className="k3-glass rounded-3xl border-[#EC4899]/25 p-3.5 sm:p-6">
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-5 md:grid-cols-4 lg:grid-cols-7">
              {uidGames.map((game) => (
                <GameIconTile
                  key={game.id}
                  game={game}
                  lang={language}
                  isAdminEdit={isAdminEdit}
                  onEdit={(g) => {
                    setEditingGame(g);
                    setModalOpen(true);
                  }}
                  onDelete={(g) => setDeletingGame(g)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {isAdminEdit && (
        <GameAdminModal
          open={modalOpen}
          game={editingGame}
          categories={categories}
          onClose={() => setModalOpen(false)}
          onSaved={handleSavedGame}
        />
      )}

      {isAdminEdit && deletingGame && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận xóa game"
          className="k3-backdrop-in fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-[3px]"
          onClick={() => !deletingBusy && setDeletingGame(null)}
        >
          <div
            className="k3-glass k3-modal-in w-full max-w-md rounded-3xl border border-rose-500/40 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-white">
                    Xóa tựa game này?
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A5A0B8]">
                    Game và toàn bộ gói nạp bên trong sẽ ẩn khỏi web.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingGame(null)}
                className="k3-press rounded-lg p-1 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded-xl border border-white/10 bg-[#0D0A20] p-3 text-xs font-semibold text-white">
              {deletingGame.name}
            </div>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingGame(null)}
                className="k3-btn-secondary rounded-xl px-4 py-2 text-xs font-bold"
              >
                Huỷ
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={handleConfirmDelete}
                className="k3-press inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {deletingBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>{deletingBusy ? "Đang xóa..." : "Xác nhận xóa"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
