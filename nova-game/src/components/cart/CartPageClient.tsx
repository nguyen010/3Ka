"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { computeCartSummary, useCartStore } from "@/hooks/useCartStore";
import { useAuthStore } from "@/hooks/useAuthStore";
import { formatVnd } from "@/lib/format";
import { withBasePath } from "@/lib/asset";
import { localizeProductName, localizeStoredGameName } from "@/lib/i18n";
import { DirectContactPanel } from "@/components/contact/DirectContactPanel";
import { PriceNoticeBanner } from "@/components/common/PriceNoticeBanner";

export function CartPageClient() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  const summary = computeCartSummary(items, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="k3-glass rounded-3xl p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#8B5CF6]/20 text-[#C084FC]">
            <ShoppingCart className="h-8 w-8" />
          </div>
          <h1 className="font-heading mt-5 text-2xl font-bold tracking-tight text-white">
            {isEn ? "Your cart is empty" : "Giỏ hàng của bạn đang trống"}
          </h1>
          <p className="mt-2 text-sm font-normal leading-relaxed text-[#A5A0B8]">
            {isEn
              ? "Pick a game to browse prices, add the packs you want to your cart, and screenshot it to send directly to 3K!"
              : "Hãy chọn tựa game bạn muốn xem giá, thêm các gói cần mua vào giỏ rồi chụp màn hình gửi trực tiếp cho 3K nhé!"}
          </p>
          <Link
            href="/games"
            className="k3-btn-primary mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
          >
            {isEn ? "Browse all game prices" : "Xem bảng giá tất cả game"}
            <ArrowRight className="h-4 w-4" />
          </Link>

          <div className="mx-auto mt-8 max-w-md text-left">
            <DirectContactPanel />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="k3-glass mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:p-5">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {isEn ? "Your cart" : "Giỏ hàng của bạn"}
          </h1>
          <p className="mt-1 text-xs font-normal leading-relaxed text-slate-200 sm:text-sm">
            {isEn
              ? `${summary.totalQuantity} ${summary.totalQuantity === 1 ? "pack" : "packs"} selected · Screenshot your cart or copy your order list and send it to 3K for bank details`
              : `${summary.totalQuantity} gói nạp đã chọn · Chụp màn hình giỏ hàng hoặc sao chép danh sách gửi cho 3K để nhận STK chuyển khoản`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/games"
            className="k3-btn-secondary inline-flex items-center gap-1.5 rounded-xl bg-[#181530]/90 px-4 py-2.5 text-xs font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            {isEn ? "Browse more packs" : "Xem thêm gói nạp"}
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/45 bg-rose-950/75 px-4 py-2.5 text-xs font-medium text-rose-200 transition hover:bg-rose-500/30"
          >
            <Trash2 className="h-4 w-4" />
            {isEn ? "Clear cart" : "Xóa giỏ hàng"}
          </button>
        </div>
      </div>

      <PriceNoticeBanner compact className="mb-6" />

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Left: Product List (Clean for Screenshot) */}
        <div className="space-y-4 lg:col-span-7 xl:col-span-8">
          {items.map((item) => {
            const gName = localizeStoredGameName(item.gameName, language);
            const pName = localizeProductName(item.productName, language);
            return (
              <div
                key={item.productId}
                className="k3-glass flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <img
                  src={withBasePath(
                    item.imageUrl || "/images/games/wuthering-waves/icon.jpg"
                  )}
                  alt={pName}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-white/10 bg-[#080817] object-contain p-2"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/games/${item.gameSlug}`}
                      className="text-xs font-medium text-[#C084FC] hover:underline"
                    >
                      {gName}
                    </Link>
                    {!gName.includes(`(${item.topUpType}`) &&
                      !gName.includes("LOGIN)") && (
                        <span className="font-tech rounded-full bg-[#8B5CF6]/20 px-2 py-0.5 text-[10px] font-medium text-[#E9D5FF]">
                          {item.topUpType}
                        </span>
                      )}
                  </div>
                  <h3 className="font-heading mt-1 text-base font-semibold text-white">
                    {pName}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <span className="font-normal text-[#E2DCF7]">
                      {isEn ? "Unit price:" : "Đơn giá:"}{" "}
                      <span className="font-tech font-medium">
                        {item.unitPriceVnd > 0
                          ? formatVnd(item.unitPriceVnd)
                          : isEn
                            ? "Contact 3K"
                            : "Liên hệ"}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-[#080817]/80 p-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white transition hover:bg-white/10"
                      aria-label={isEn ? "Decrease quantity" : "Giảm số lượng"}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="font-tech min-w-[28px] text-center text-sm font-semibold text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6] text-white transition hover:bg-[#A855F7]"
                      aria-label={isEn ? "Increase quantity" : "Tăng số lượng"}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-tech text-base font-semibold text-[#C084FC]">
                      {item.unitPriceVnd > 0
                        ? formatVnd(item.unitPriceVnd * item.quantity)
                        : isEn
                          ? "Contact 3K"
                          : "Liên hệ"}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="rounded-lg p-1.5 text-[#A5A0B8] hover:bg-rose-500/15 hover:text-rose-300"
                      aria-label={isEn ? "Remove from cart" : "Xóa khỏi giỏ"}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Order Summary + Direct Contact with 3K */}
        <div className="k3-glass sticky top-20 overflow-hidden rounded-3xl p-6 lg:col-span-5 xl:col-span-4">
          <img
            src={withBasePath("/images/aemeath-cart-bg.webp")}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-70 select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(11, 10, 24, 0.78) 0%, rgba(12, 11, 26, 0.66) 55%, rgba(11, 10, 24, 0.78) 100%)",
            }}
          />

          <div className="relative z-10">
            <h2 className="font-heading text-lg font-semibold text-white">
              {isEn ? "Order summary" : "Tóm tắt đơn hàng"}
            </h2>

            <div className="mt-4 space-y-2.5 border-t border-white/12 pt-4 text-sm">
              <div className="flex justify-between text-[#D8D2EC]">
                <span>{isEn ? "Total items" : "Tổng số lượng"}</span>
                <span className="font-tech font-medium text-white">
                  {isEn
                    ? `${summary.totalQuantity} ${summary.totalQuantity === 1 ? "pack" : "packs"}`
                    : `${summary.totalQuantity} gói`}
                </span>
              </div>
              <div className="flex justify-between text-[#D8D2EC]">
                <span>{isEn ? "Subtotal" : "Tạm tính"}</span>
                <span className="font-tech font-medium text-white">
                  {formatVnd(summary.subtotalVnd)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/12 pt-3.5">
                <span className="font-heading font-semibold text-white">
                  {isEn ? "Total" : "Tổng cộng"}
                </span>
                <span className="font-tech text-xl font-bold text-[#C084FC]">
                  {formatVnd(summary.subtotalVnd)}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <DirectContactPanel items={items} totalVnd={summary.subtotalVnd} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
