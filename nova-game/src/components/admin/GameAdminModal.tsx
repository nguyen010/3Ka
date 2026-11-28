"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, Upload, X } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";
import type { Game, GameCategory } from "@/types";

interface GameAdminModalProps {
  open: boolean;
  game: Game | null; // null = Create new game
  categories: GameCategory[];
  onClose: () => void;
  onSaved: (game: Game, isNew: boolean) => void;
}

function slugifyGameName(val: string): string {
  return val
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function GameAdminModal({
  open,
  game,
  categories,
  onClose,
  onSaved,
}: GameAdminModalProps) {
  const pushToast = useAuthStore((s) => s.pushToast);
  const isEditing = Boolean(game);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [topUpType, setTopUpType] = useState<"LOGIN" | "UID">("LOGIN");
  const [iconUrl, setIconUrl] = useState("/images/owner-3k.jpg");
  const [bannerUrl, setBannerUrl] = useState("/images/promo-nebula.jpg");
  const [shortDescription, setShortDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<"icon" | "banner" | null>(
    null
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (game) {
      setName(game.name);
      setSlug(game.slug);
      setSlugTouched(true);
      setTopUpType(game.topUpType);
      setIconUrl(game.iconUrl);
      setBannerUrl(game.bannerUrl);
      setShortDescription(game.shortDescription);
    } else {
      setName("");
      setSlug("");
      setSlugTouched(false);
      setTopUpType("LOGIN");
      setIconUrl("/images/owner-3k.jpg");
      setBannerUrl("/images/promo-nebula.jpg");
      setShortDescription("");
    }
    setError("");
  }, [open, game]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleUpload = async (
    file: File,
    field: "icon" | "banner"
  ) => {
    setUploadingField(field);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Tải ảnh thất bại.");
        return;
      }
      if (field === "icon") setIconUrl(json.url);
      else setBannerUrl(json.url);
    } catch {
      setError("Không thể tải ảnh lên.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Vui lòng nhập tên tựa game.");
      return;
    }

    const cleanSlug = (slug || slugifyGameName(name)).trim();
    if (!isEditing && cleanSlug.length < 2) {
      setError("Đường dẫn (slug) game chưa hợp lệ.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const category =
        categories.find((c) => c.topUpType === topUpType) || categories[0];

      const res = await fetch("/api/admin/games", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                id: game!.id,
                name: name.trim(),
                topUpType,
                iconUrl: iconUrl.trim(),
                bannerUrl: bannerUrl.trim(),
                shortDescription: shortDescription.trim(),
              }
            : {
                name: name.trim(),
                slug: cleanSlug,
                topUpType,
                categoryId: category?.id || (topUpType === "UID" ? "cat_uid" : "cat_login"),
                iconUrl: iconUrl.trim(),
                bannerUrl: bannerUrl.trim(),
                shortDescription:
                  shortDescription.trim() ||
                  `Dịch vụ nạp ${name.trim()} (${topUpType}) chính hãng tại 3Knapgame.`,
                isActive: true,
              }
        ),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể lưu tựa game.");
        return;
      }

      pushToast({
        title: isEditing ? `Đã cập nhật: ${json.game.name}` : `Đã thêm game: ${json.game.name}`,
        variant: "success",
      });
      onSaved(json.game, !isEditing);
      onClose();
    } catch {
      setError("Lỗi kết nối khi lưu tựa game.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Sửa tựa game" : "Thêm tựa game mới"}
      className="k3-backdrop-in fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="k3-glass k3-modal-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#A855F7]/45 p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="font-heading text-lg font-bold text-white">
            {isEditing ? `Sửa game: ${game!.name}` : "Thêm tựa game mới"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="k3-press rounded-xl p-1.5 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
              Tên tựa game *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                const v = e.target.value;
                setName(v);
                if (!isEditing && !slugTouched) {
                  setSlug(slugifyGameName(v));
                }
              }}
              placeholder="VD: Zenless Zone Zero (LOGIN)"
              className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
            />
          </div>

          {!isEditing && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
                Đường dẫn (slug) *
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugifyGameName(e.target.value));
                }}
                placeholder="vd: zenless-zone-zero"
                className="font-mono w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2 text-xs text-white focus:border-[#A855F7] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
              Hình thức nạp
            </label>
            <select
              value={topUpType}
              onChange={(e) =>
                setTopUpType(e.target.value === "UID" ? "UID" : "LOGIN")
              }
              className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-xs font-semibold text-white focus:border-[#A855F7] focus:outline-none"
            >
              <option value="LOGIN" className="bg-[#100D25]">
                Nạp LOGIN (Tiết kiệm hơn)
              </option>
              <option value="UID" className="bg-[#100D25]">
                Nạp UID (Siêu tốc 1s)
              </option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
              Ảnh Icon Game
            </label>
            <div className="flex items-center gap-3">
              <img
                src={iconUrl || "/images/owner-3k.jpg"}
                alt="Icon preview"
                className="h-14 w-14 shrink-0 rounded-xl border border-white/15 object-cover"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="text"
                  value={iconUrl}
                  onChange={(e) => setIconUrl(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3 py-2 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                />
                <label className="k3-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#A855F7]/45 bg-[#8B5CF6]/15 px-3 py-1.5 text-xs font-semibold text-[#E9D5FF] hover:bg-[#8B5CF6]/25">
                  {uploadingField === "icon" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  <span>Tải ảnh Icon từ máy</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUpload(f, "icon");
                    }}
                    disabled={uploadingField !== null}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
              Mô tả ngắn (tuỳ chọn)
            </label>
            <textarea
              rows={2}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Mô tả ngắn hiển thị dưới tên game..."
              className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2 text-xs text-white focus:border-[#A855F7] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="k3-btn-secondary rounded-xl px-4 py-2.5 text-xs font-bold"
            >
              Huỷ
            </button>
            <button
              type="submit"
              disabled={saving || uploadingField !== null}
              className="k3-btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? "Đang lưu..." : isEditing ? "Lưu thay đổi" : "Tạo game"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
