"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, Upload, X } from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";
import { formatVnd } from "@/lib/format";
import type { Game, Product, ProductCategory } from "@/types";

interface ProductAdminModalProps {
  open: boolean;
  game: Game;
  categories: ProductCategory[];
  product: Product | null; // null = Add new pack
  defaultCategoryId?: string;
  onClose: () => void;
  onSaved: (product: Product, isNew: boolean) => void;
}

const PRICE_PRESETS = [-5000, -2000, -1000, 1000, 2000, 5000];

export function ProductAdminModal({
  open,
  game,
  categories,
  product,
  defaultCategoryId,
  onClose,
  onSaved,
}: ProductAdminModalProps) {
  const pushToast = useAuthStore((s) => s.pushToast);
  const isEditing = Boolean(product);

  const [name, setName] = useState("");
  const [priceVnd, setPriceVnd] = useState("100000");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (product) {
      setName(product.name);
      setPriceVnd(String(product.priceVnd));
      setCategoryId(product.productCategoryId || categories[0]?.id || "");
      setImageUrl(product.imageUrl || "");
      setDescription(product.description || "");
      setIsAvailable(product.isAvailable);
    } else {
      setName("");
      setPriceVnd("100000");
      setCategoryId(
        defaultCategoryId && defaultCategoryId !== "ALL"
          ? defaultCategoryId
          : categories[0]?.id || ""
      );
      setImageUrl("");
      setDescription("");
      setIsAvailable(true);
    }
    setError("");
  }, [open, product, categories, defaultCategoryId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const numericPrice = Math.max(0, Math.round(Number(priceVnd) || 0));

  const handleAdjustPrice = (delta: number) => {
    const next = Math.max(0, numericPrice + delta);
    setPriceVnd(String(next));
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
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
      setImageUrl(json.url);
      pushToast({
        title: "Đã tải ảnh lên",
        description: "Ảnh mới sẽ hiển thị ngay khi bạn bấm Lưu.",
        variant: "success",
      });
    } catch {
      setError("Không thể kết nối máy chủ tải ảnh.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Vui lòng nhập tên gói nạp.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/products", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                id: product!.id,
                name: name.trim(),
                priceVnd: numericPrice,
                productCategoryId: categoryId || product!.productCategoryId,
                imageUrl: imageUrl.trim(),
                description: description.trim(),
                isAvailable,
              }
            : {
                gameId: game.id,
                productCategoryId: categoryId || categories[0]?.id || "pcat_default",
                name: name.trim(),
                priceVnd: numericPrice,
                imageUrl: imageUrl.trim(),
                description: description.trim(),
                isAvailable,
              }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể lưu thay đổi.");
        return;
      }

      pushToast({
        title: isEditing ? `Đã cập nhật: ${json.product.name}` : `Đã thêm gói: ${json.product.name}`,
        description:
          json.product.priceVnd > 0
            ? `Giá hiển thị mới: ${formatVnd(json.product.priceVnd)}`
            : "Giá hiển thị: Liên hệ",
        variant: "success",
      });
      onSaved(json.product, !isEditing);
      onClose();
    } catch {
      setError("Lỗi mạng khi lưu gói nạp.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Sửa gói nạp" : "Thêm gói nạp mới"}
      className="k3-backdrop-in fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="k3-glass k3-modal-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#A855F7]/45 p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#C084FC] uppercase">
              {game.name}
            </p>
            <h3 className="font-heading text-lg font-bold text-white">
              {isEditing ? "Sửa gói nạp trực tiếp" : "Thêm gói nạp mới"}
            </h3>
          </div>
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
              Tên gói nạp *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: 6480 + 1600 Lunites"
              className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#E2DCF7]">
                Giá bán (VNĐ) *
              </label>
              <span className="font-tech text-xs font-semibold text-[#C084FC]">
                {numericPrice > 0 ? formatVnd(numericPrice) : "Liên hệ"}
              </span>
            </div>
            <input
              type="number"
              min={0}
              step={500}
              required
              value={priceVnd}
              onChange={(e) => setPriceVnd(e.target.value)}
              className="font-tech w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-sm font-bold text-white focus:border-[#A855F7] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {PRICE_PRESETS.map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => handleAdjustPrice(delta)}
                  className={`k3-press rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                    delta < 0
                      ? "border-rose-400/30 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20"
                      : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
                  }`}
                >
                  {delta > 0 ? `+${delta / 1000}k` : `${delta / 1000}k`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPriceVnd("0")}
                className="k3-press rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] font-semibold text-[#D4CEE6] hover:bg-white/10"
              >
                Đặt &quot;Liên hệ&quot;
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[#A5A0B8]">
              Nhập <code>0</code> nếu muốn hiển thị chữ &quot;Liên hệ&quot; thay vì giá tiền.
            </p>
          </div>

          {categories.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
                Danh mục gói
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-xs font-medium text-white focus:border-[#A855F7] focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#100D25]">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
              Ảnh gói nạp (Tải từ máy hoặc dán URL)
            </label>
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#080817]">
                <img
                  src={imageUrl || game.iconUrl}
                  alt="Preview"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Để trống để dùng ảnh mặc định hoặc tải ảnh lên..."
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3 py-2 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                />
                <label className="k3-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#A855F7]/45 bg-[#8B5CF6]/15 px-3 py-1.5 text-xs font-semibold text-[#E9D5FF] hover:bg-[#8B5CF6]/25">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  <span>{uploading ? "Đang tải ảnh..." : "Chọn ảnh từ máy"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleUploadFile}
                    disabled={uploading}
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
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú ngắn gọn cho gói nạp..."
              className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2 text-xs text-white focus:border-[#A855F7] focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#E2DCF7]">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 accent-[#22C55E]"
            />
            <span>Đang mở bán (bỏ chọn nếu muốn hiện &quot;Hết hàng&quot;)</span>
          </label>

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
              disabled={saving || uploading}
              className="k3-btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-extrabold disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? "Đang lưu..." : isEditing ? "Lưu thay đổi" : "Thêm gói nạp"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
