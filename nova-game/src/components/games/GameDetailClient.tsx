"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Info,
  Loader2,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { StickyCartSidebar } from "@/components/cart/StickyCartSidebar";
import { PriceNoticeBanner } from "@/components/common/PriceNoticeBanner";
import { ProductAdminModal } from "@/components/admin/ProductAdminModal";
import { useAuthStore } from "@/hooks/useAuthStore";
import {
  localizeCategoryName,
  localizeGameFullDesc,
  localizeGameName,
  localizeGameNotices,
  localizeServerName,
} from "@/lib/i18n";
import type { GameWithDetails, Product } from "@/types";

interface GameDetailClientProps {
  game: GameWithDetails;
}

export function GameDetailClient({ game }: GameDetailClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(game.products);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  const language = useAuthStore((s) => s.language);
  const user = useAuthStore((s) => s.user);
  const adminEditMode = useAuthStore((s) => s.adminEditMode);
  const pushToast = useAuthStore((s) => s.pushToast);

  const isEn = language === "en";
  const isAdminEdit = user?.role === "ADMIN" && adminEditMode;

  // Admin inline modal & bulk state (inactive & unmounted for regular visitors)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkDelta, setBulkDelta] = useState("-2000");
  const [bulkBusy, setBulkBusy] = useState(false);

  useEffect(() => {
    setProducts(game.products);
  }, [game.products]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "ALL") return products;
    return products.filter((p) => p.productCategoryId === activeCategory);
  }, [products, activeCategory]);

  const handleOpenAdd = useCallback(() => {
    setEditingProduct(null);
    setModalOpen(true);
  }, []);

  const handleAdminEdit = useCallback((prod: Product) => {
    setEditingProduct(prod);
    setModalOpen(true);
  }, []);

  const handleAdminDeletePrompt = useCallback((prod: Product) => {
    setDeletingProduct(prod);
  }, []);

  const handleProductSaved = useCallback(
    (saved: Product, isNew: boolean) => {
      setProducts((prev) => {
        if (isNew) return [...prev, saved];
        return prev.map((p) => (p.id === saved.id ? saved : p));
      });
      router.refresh();
    },
    [router]
  );

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setDeletingBusy(true);
    try {
      const res = await fetch(`/api/admin/products?id=${deletingProduct.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Không thể xóa gói",
          description: json.error,
          variant: "error",
        });
        return;
      }
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      pushToast({
        title: `Đã xóa: ${deletingProduct.name}`,
        variant: "info",
      });
      setDeletingProduct(null);
      router.refresh();
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleBulkApply = async (deltaOverride?: number) => {
    const delta =
      typeof deltaOverride === "number"
        ? deltaOverride
        : Math.round(Number(bulkDelta) || 0);
    if (!delta) {
      pushToast({
        title: "Nhập số tiền cần tăng/giảm khác 0",
        variant: "error",
      });
      return;
    }

    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId: game.id,
          productCategoryId: activeCategory,
          deltaVnd: delta,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Lỗi điều chỉnh giá",
          description: json.error,
          variant: "error",
        });
        return;
      }
      if (Array.isArray(json.products)) {
        setProducts(json.products);
      }
      pushToast({
        title: `Đã chỉnh giá ${json.updatedCount} gói (${delta > 0 ? "+" : ""}${delta / 1000}k)`,
        variant: "success",
      });
      router.refresh();
    } finally {
      setBulkBusy(false);
    }
  };

  const localizedName = localizeGameName(game, language);
  const displayName =
    localizedName.includes(`(${game.topUpType}`) ||
    localizedName.includes("LOGIN)")
      ? localizedName
      : `${localizedName} (${game.topUpType})`;

  const notices = localizeGameNotices(game, language);
  const fullDesc = localizeGameFullDesc(game, language);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-white/12 bg-[#101119]/85 px-3 py-1.5 text-xs font-normal text-slate-200"
      >
        <Link href="/" className="transition-colors hover:text-white">
          {isEn ? "Home" : "Trang chủ"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/games" className="transition-colors hover:text-white">
          {isEn ? "Game top-up" : "Nạp game"}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#C084FC]">{displayName}</span>
      </nav>

      {/* Sleek Horizontal Game Header Banner with Hot Character Art */}
      <div className="k3-glass relative mb-6 overflow-hidden rounded-2xl border border-white/15">
        <div
          className="relative flex flex-col gap-4 p-4 sm:min-h-[136px] sm:flex-row sm:items-center sm:px-6 sm:py-5"
          style={{
            background: `linear-gradient(105deg, #121122 0%, ${game.gradientFrom} 48%, #0E0E18 100%)`,
          }}
        >
          {/* Full-fit hot character banner on the right half */}
          <img
            src={game.bannerUrl}
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center opacity-70 sm:w-[76%] sm:opacity-90"
            style={{
              maskImage:
                "linear-gradient(to left, black 50%, rgba(0,0,0,0.68) 74%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to left, black 50%, rgba(0,0,0,0.68) 74%, transparent 100%)",
            }}
          />
          {/* Left-side readability scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, rgba(14,14,24,0.92) 0%, rgba(14,14,24,0.72) 40%, rgba(14,14,24,0.12) 72%, rgba(14,14,24,0.22) 100%)",
            }}
          />

          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#A855F7]/65 bg-[#0E0B22] shadow-lg sm:h-20 sm:w-20">
            <img
              src={game.iconUrl}
              alt={displayName}
              width={80}
              height={80}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="relative flex-1">
            <h1 className="font-heading text-xl font-bold tracking-tight text-white sm:text-2xl">
              {displayName}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#8B5CF6]/45 bg-[#8B5CF6]/20 px-2.5 py-0.5 text-xs font-medium text-[#E9D5FF]">
                <ShieldCheck className="h-3 w-3 text-[#C084FC]" />
                {isEn ? "Official reseller" : "Đại lý chính thức"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/15 px-2.5 py-0.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
                {isEn ? "Safe · Receipt available" : "An toàn · Có cấp bill"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-[#EC4899]/35 bg-[#EC4899]/15 px-2.5 py-0.5 text-xs font-medium text-pink-200">
                <Zap className="h-3 w-3 text-[#FBBF24]" />
                {game.topUpType === "UID"
                  ? isEn
                    ? "Instant 1s UID top-up"
                    : "Nạp UID tốc độ 1 giây"
                  : isEn
                    ? "Fast processing"
                    : "Xử lý nhanh chóng"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Compact Product Selection Box */}
        <div className="space-y-5 lg:col-span-8 xl:col-span-9">
          <div className="k3-glass rounded-2xl p-4 sm:p-6">
            {/* Section Title + Private Admin Controls */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <h2 className="font-heading flex items-center gap-2.5 text-base font-semibold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
                {isEn ? "Select top-up pack" : "Chọn gói nạp"}
              </h2>

              {isAdminEdit ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBulkOpen((v) => !v)}
                    className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span>Tăng/Giảm giá hàng loạt</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenAdd}
                    className="k3-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm gói nạp mới</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs font-normal text-[#A5A0B8]">
                  {isEn
                    ? "Tap any pack to add to cart"
                    : "Bấm trực tiếp vào gói để thêm vào giỏ"}
                </span>
              )}
            </div>

            {/* Admin-only Bulk Price Adjustment Strip */}
            {isAdminEdit && bulkOpen && (
              <div className="k3-item-in mb-4 rounded-2xl border border-[#A855F7]/45 bg-[#120D29]/95 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#E9D5FF]">
                    Chỉnh giá nhanh cho{" "}
                    {activeCategory === "ALL" ? "tất cả gói" : "danh mục đang chọn"}{" "}
                    (bỏ qua gói &quot;Liên hệ&quot;):
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[-5000, -2000, -1000, 1000, 2000, 5000].map((d) => (
                      <button
                        key={d}
                        type="button"
                        disabled={bulkBusy}
                        onClick={() => handleBulkApply(d)}
                        className={`k3-press rounded-lg border px-2.5 py-1 text-xs font-bold ${
                          d < 0
                            ? "border-rose-400/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
                            : "border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                        }`}
                      >
                        {d > 0 ? `+${d / 1000}k` : `${d / 1000}k`}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    step={500}
                    value={bulkDelta}
                    onChange={(e) => setBulkDelta(e.target.value)}
                    placeholder="VD: -2000 hoặc 5000"
                    className="font-tech w-44 rounded-xl border border-white/15 bg-[#080817] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#A855F7] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => handleBulkApply()}
                    className="k3-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                  >
                    {bulkBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Áp dụng số tiền tuỳ chỉnh</span>
                  </button>
                </div>
              </div>
            )}

            {/* Prominent Price Disclaimer Notice */}
            <PriceNoticeBanner compact className="mb-4" />

            {/* Compact Notices inside Chọn gói nạp */}
            {notices.length > 0 && (
              <div className="mb-5 rounded-xl border border-white/10 bg-[#0E0B22]/90 p-3.5 text-xs font-normal leading-relaxed text-[#D8D2EC]">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C084FC]" />
                  <div className="space-y-1">
                    {notices.map((n, idx) => (
                      <p key={idx}>{n}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Category Tabs (only if > 1 category) */}
            {game.productCategories.length > 1 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory("ALL")}
                  className={`k3-press rounded-xl border px-3 py-1.5 text-xs font-medium sm:px-3.5 ${
                    activeCategory === "ALL"
                      ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.6)]"
                      : "border-white/10 bg-[#100D25] text-[#A5A0B8] hover:border-white/25 hover:text-white"
                  }`}
                >
                  {isEn ? "All" : "Tất cả"} ({products.length})
                </button>
                {game.productCategories.map((cat) => {
                  const count = products.filter(
                    (p) => p.productCategoryId === cat.id
                  ).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`k3-press rounded-xl border px-3 py-1.5 text-xs font-medium sm:px-3.5 ${
                        activeCategory === cat.id
                          ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-[0_4px_16px_-4px_rgba(139,92,246,0.6)]"
                          : "border-white/10 bg-[#100D25] text-[#A5A0B8] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {localizeCategoryName(cat.name, language)} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Compact 5-column Product Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  game={game}
                  product={product}
                  isAdminEdit={isAdminEdit}
                  onAdminEdit={handleAdminEdit}
                  onAdminDelete={handleAdminDeletePrompt}
                />
              ))}
            </div>
          </div>

          {/* Description Card */}
          <div className="k3-glass rounded-2xl p-5">
            <h3 className="font-heading flex items-center gap-2.5 text-sm font-semibold text-white sm:text-base">
              <span className="h-4 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
              {isEn ? "Service description" : "Mô tả dịch vụ"}
            </h3>
            <p className="mt-2.5 text-xs font-normal leading-relaxed text-[#A5A0B8] sm:text-sm">
              {fullDesc}
            </p>
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[#C084FC]">
                {isEn ? "Supported servers:" : "Máy chủ hỗ trợ:"}
              </span>
              {game.servers.map((srv) => (
                <span
                  key={srv}
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-normal text-white"
                >
                  {localizeServerName(srv, language)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Sticky Order Summary Cart */}
        <div className="hidden lg:col-span-4 lg:block xl:col-span-3">
          <StickyCartSidebar />
        </div>
      </div>

      {/* Private Admin Product Edit / Add Modal */}
      {isAdminEdit && (
        <ProductAdminModal
          open={modalOpen}
          game={game}
          categories={game.productCategories}
          product={editingProduct}
          defaultCategoryId={activeCategory}
          onClose={() => setModalOpen(false)}
          onSaved={handleProductSaved}
        />
      )}

      {/* Private Admin Confirm Delete Modal */}
      {isAdminEdit && deletingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận xóa gói nạp"
          className="k3-backdrop-in fixed inset-0 z-[95] flex items-center justify-center bg-black/80 p-4 backdrop-blur-[3px]"
          onClick={() => !deletingBusy && setDeletingProduct(null)}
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
                    Xóa gói nạp này?
                  </h3>
                  <p className="mt-0.5 text-xs text-[#A5A0B8]">
                    Gói sẽ biến mất khỏi bảng giá ngay lập tức.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingProduct(null)}
                className="k3-press rounded-lg p-1 text-[#A5A0B8] hover:bg-white/10 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#0D0A20] p-3 text-xs font-semibold text-white">
              {deletingProduct.name}
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingProduct(null)}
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
    </div>
  );
}
