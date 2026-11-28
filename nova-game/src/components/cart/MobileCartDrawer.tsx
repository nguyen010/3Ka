"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { computeCartSummary, useCartStore } from "@/hooks/useCartStore";
import { useAuthStore } from "@/hooks/useAuthStore";
import { formatVnd } from "@/lib/format";
import { withBasePath } from "@/lib/asset";
import { localizeProductName, localizeStoredGameName } from "@/lib/i18n";
import { DirectContactPanel } from "@/components/contact/DirectContactPanel";

export function MobileCartDrawer() {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const setDrawerOpen = useCartStore((s) => s.setDrawerOpen);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  const summary = computeCartSummary(items, 0);

  return (
    <>
      {/* Floating Mobile Cart Button (hidden when already viewing /cart) */}
      {pathname !== "/cart" && summary.totalQuantity > 0 && !isDrawerOpen && (
        <div className="fixed right-4 bottom-4 left-4 z-40 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="k3-btn-primary flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-sm font-semibold shadow-2xl"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              {isEn
                ? `Cart (${summary.totalQuantity} ${summary.totalQuantity === 1 ? "pack" : "packs"})`
                : `Giỏ hàng (${summary.totalQuantity} gói)`}
            </span>
            <span className="font-tech flex items-center gap-1.5 font-semibold">
              {formatVnd(summary.subtotalVnd)}
              <ArrowRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {/* Instant Lightweight Slide-Over Cart Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[85] flex justify-end">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/75"
          />
          <div className="relative flex h-full w-full max-w-md flex-col overflow-hidden border-l border-[#8B5CF6]/35 bg-[#0D0B1E] shadow-2xl">
            {/* Full-bleed 4K Aemeath (Wuthering Waves) Cart Background */}
            <img
              src={withBasePath("/images/aemeath-cart-bg.webp")}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom select-none"
            />
            {/* Balanced dark gradient scrim: strong readability at top, clear Aemeath showcase at bottom */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(10, 9, 22, 0.52) 0%, rgba(12, 10, 26, 0.34) 48%, rgba(10, 9, 22, 0.12) 78%, rgba(10, 9, 22, 0.35) 100%)",
              }}
            />

            <div className="relative z-10 flex items-center justify-between border-b border-white/12 bg-[#0D0B1E]/60 px-5 py-4 backdrop-blur-sm">
              <div className="flex items-center gap-2.5">
                <ShoppingCart className="h-5 w-5 text-[#C084FC]" />
                <h2 className="font-heading text-base font-semibold text-white">
                  {isEn ? "Cart" : "Giỏ hàng"} ({summary.totalQuantity})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl bg-white/10 p-2 text-[#D4CEE6] hover:bg-white/15 hover:text-white"
                aria-label={isEn ? "Close cart" : "Đóng giỏ hàng"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative z-10 flex-1 overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-dashed border-white/20 bg-[#0C0B1B]/62 px-4 py-6 text-center backdrop-blur-sm">
                    <ShoppingCart className="mx-auto h-9 w-9 text-[#C084FC]/70" />
                    <p className="font-heading mt-3 text-base font-semibold text-white">
                      {isEn
                        ? "Your cart is empty"
                        : "Giỏ hàng của bạn đang trống"}
                    </p>
                    <p className="mt-1 text-xs font-normal leading-relaxed text-[#D8D2EC]">
                      {isEn
                        ? "Browse game top-up prices and add packs you want to screenshot for 3K!"
                        : "Khám phá bảng giá game và thêm gói muốn mua để chụp gửi cho 3K nhé!"}
                    </p>
                    <Link
                      href="/games"
                      onClick={() => setDrawerOpen(false)}
                      className="k3-btn-primary mt-4 inline-flex rounded-xl px-5 py-2.5 text-xs font-semibold"
                    >
                      {isEn ? "Browse game prices" : "Khám phá bảng giá game"}
                    </Link>
                  </div>
                  <DirectContactPanel compact />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-3">
                    {items.map((item) => {
                      const gName = localizeStoredGameName(
                        item.gameName,
                        language
                      );
                      const pName = localizeProductName(
                        item.productName,
                        language
                      );
                      return (
                        <div
                          key={item.productId}
                          className="flex gap-3 rounded-2xl border border-white/15 bg-[#121026]/82 p-3.5 backdrop-blur-sm"
                        >
                          <img
                            src={withBasePath(
                              item.imageUrl || "/images/games/wuthering-waves/icon.jpg"
                            )}
                            alt={pName}
                            width={56}
                            height={56}
                            className="h-14 w-14 shrink-0 rounded-xl border border-white/10 bg-[#080817] object-contain p-1"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-[11px] font-medium text-[#C084FC]">
                                  {gName}
                                </p>
                                <p className="font-heading text-xs font-medium text-white">
                                  {pName}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.productId)}
                                className="rounded-lg p-1 text-[#A5A0B8] hover:text-rose-400"
                                aria-label={isEn ? "Remove" : "Xóa"}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div className="mt-2 flex items-center justify-between">
                              <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#080817] p-0.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      item.productId,
                                      item.quantity - 1
                                    )
                                  }
                                  className="flex h-6 w-6 items-center justify-center rounded text-white hover:bg-white/10"
                                  aria-label={isEn ? "Decrease" : "Giảm"}
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="font-tech min-w-[20px] text-center text-xs font-semibold">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      item.productId,
                                      item.quantity + 1
                                    )
                                  }
                                  className="flex h-6 w-6 items-center justify-center rounded text-white hover:bg-white/10"
                                  aria-label={isEn ? "Increase" : "Tăng"}
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="font-tech text-sm font-semibold text-white">
                                {formatVnd(item.unitPriceVnd * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Subtotal + Direct Contact */}
                  <div className="rounded-2xl border border-white/15 bg-[#0C0B1B]/80 p-4 backdrop-blur-sm">
                    <div className="mb-3 flex items-center justify-between text-sm">
                      <span className="font-heading font-semibold text-white">
                        {isEn ? "Total" : "Tổng cộng"}
                      </span>
                      <span className="font-tech text-lg font-bold text-[#C084FC]">
                        {formatVnd(summary.subtotalVnd)}
                      </span>
                    </div>
                    <DirectContactPanel
                      items={items}
                      totalVnd={summary.subtotalVnd}
                      compact
                    />
                  </div>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="relative z-10 border-t border-white/12 bg-[#0D0B1E]/80 px-5 py-3.5 backdrop-blur-sm">
                <div className="flex gap-2">
                  <Link
                    href="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="k3-btn-secondary flex-1 rounded-xl py-2.5 text-center text-xs font-medium"
                  >
                    {isEn ? "Open cart page" : "Mở trang giỏ hàng"}
                  </Link>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    {isEn ? "Clear all" : "Xóa hết"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
