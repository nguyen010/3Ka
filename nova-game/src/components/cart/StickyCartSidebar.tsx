"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { computeCartSummary, useCartStore } from "@/hooks/useCartStore";
import { useAuthStore } from "@/hooks/useAuthStore";
import { formatVnd } from "@/lib/format";
import { withBasePath } from "@/lib/asset";
import { localizeProductName, localizeStoredGameName } from "@/lib/i18n";
import { DirectContactPanel } from "@/components/contact/DirectContactPanel";

export function StickyCartSidebar() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  const summary = computeCartSummary(items, 0);

  return (
    <aside className="k3-glass sticky top-20 overflow-hidden rounded-3xl p-5">
      {/* 4K Aemeath (Wuthering Waves) Cart Background */}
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
            "linear-gradient(180deg, rgba(11, 10, 24, 0.78) 0%, rgba(12, 11, 26, 0.68) 55%, rgba(11, 10, 24, 0.78) 100%)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between border-b border-white/12 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="h-5 w-1 rounded-full bg-gradient-to-b from-[#8B5CF6] to-[#EC4899]" />
          <div>
            <h2 className="font-heading text-sm font-semibold text-white">
              {isEn ? "Order summary" : "Thông tin đơn hàng"}
            </h2>
            <p className="text-[11px] font-normal text-[#A5A0B8]">
              {isEn
                ? `${summary.totalQuantity} ${summary.totalQuantity === 1 ? "pack" : "packs"} selected`
                : `${summary.totalQuantity} gói đã chọn`}
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-rose-300 transition hover:text-rose-200"
          >
            {isEn ? "Clear all" : "Xóa hết"}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="relative z-10 my-5 rounded-2xl border border-dashed border-white/20 bg-[#0C0B1B]/72 px-4 py-7 text-center backdrop-blur-sm">
          <ShoppingCart className="mx-auto h-8 w-8 text-[#C084FC]/70" />
          <p className="font-heading mt-2.5 text-sm font-semibold text-white">
            {isEn ? "Cart is empty" : "Giỏ hàng trống"}
          </p>
          <p className="mt-1 text-xs font-normal leading-relaxed text-[#D8D2EC]">
            {isEn
              ? "Select packs on the left to calculate your total and screenshot for 3K."
              : "Chọn gói nạp bên trái để tính tổng giá và chụp gửi cho 3K."}
          </p>
        </div>
      ) : (
        <div className="relative z-10">
          <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pr-1">
            {items.map((item) => {
              const gName = localizeStoredGameName(item.gameName, language);
              const pName = localizeProductName(item.productName, language);
              return (
                <div
                  key={item.productId}
                  className="k3-item-in rounded-2xl border border-white/10 bg-[#100D25]/82 p-3 backdrop-blur-sm transition-colors duration-200 hover:border-[#8B5CF6]/45"
                >
                  <div className="flex items-start gap-2.5">
                    <img
                      src={withBasePath(
                        item.imageUrl || "/images/games/wuthering-waves/icon.jpg"
                      )}
                      alt={pName}
                      width={48}
                      height={48}
                      decoding="async"
                      className="h-12 w-12 shrink-0 rounded-xl border border-white/12 bg-[#080817]/90 object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0 flex-1">
                          <span className="block truncate text-[11px] font-medium text-[#C084FC]">
                            {gName.includes(`(${item.topUpType}`) ||
                            gName.includes("LOGIN)")
                              ? gName
                              : `${gName} · ${item.topUpType}`}
                          </span>
                          <p className="font-heading mt-0.5 line-clamp-2 text-xs font-medium leading-snug text-white">
                            {pName}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="shrink-0 rounded-lg p-1 text-[#A5A0B8] hover:bg-rose-500/15 hover:text-rose-300"
                          aria-label={isEn ? "Remove item" : "Xóa sản phẩm"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#080817]/80 p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        className="k3-press flex h-6 w-6 items-center justify-center rounded-md text-[#A5A0B8] hover:bg-white/10 hover:text-white"
                        aria-label={isEn ? "Decrease" : "Giảm"}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-tech min-w-[20px] text-center text-xs font-semibold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        className="k3-press flex h-6 w-6 items-center justify-center rounded-md text-[#A5A0B8] hover:bg-white/10 hover:text-white"
                        aria-label={isEn ? "Increase" : "Tăng"}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-tech text-sm font-semibold text-white">
                      {item.unitPriceVnd > 0
                        ? formatVnd(item.unitPriceVnd * item.quantity)
                        : isEn
                          ? "Contact 3K"
                          : "Liên hệ"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs">
            <div className="flex justify-between text-[#A5A0B8]">
              <span>
                {isEn
                  ? `Subtotal (${summary.totalQuantity} ${summary.totalQuantity === 1 ? "pack" : "packs"})`
                  : `Tạm tính (${summary.totalQuantity} gói)`}
              </span>
              <span className="font-tech font-medium text-white">
                {formatVnd(summary.subtotalVnd)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-sm">
              <span className="font-heading font-semibold text-white">
                {isEn ? "Total" : "Tổng cộng"}
              </span>
              <span className="font-tech text-lg font-bold text-[#C084FC]">
                {formatVnd(summary.subtotalVnd)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Direct Contact Methods (No online checkout) */}
      <div className="relative z-10 mt-4">
        <DirectContactPanel
          items={items}
          totalVnd={summary.subtotalVnd}
          compact
        />
      </div>

      {items.length > 0 && (
        <Link
          href="/cart"
          className="k3-btn-secondary relative z-10 mt-2.5 flex items-center justify-center rounded-xl py-2.5 text-xs font-medium"
        >
          {isEn
            ? "Open cart page (easy screenshot)"
            : "Mở trang giỏ hàng (dễ chụp màn hình)"}
        </Link>
      )}
    </aside>
  );
}
