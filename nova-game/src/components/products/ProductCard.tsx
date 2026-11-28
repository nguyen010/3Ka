"use client";

import { memo } from "react";
import { Minus, Plus } from "lucide-react";
import { useCartStore } from "@/hooks/useCartStore";
import { useAuthStore } from "@/hooks/useAuthStore";
import { formatVnd } from "@/lib/format";
import { localizeProductName } from "@/lib/i18n";
import type { Game, Product } from "@/types";

interface ProductCardProps {
  game: Game;
  product: Product;
}

export const ProductCard = memo(function ProductCard({
  game,
  product,
}: ProductCardProps) {
  // Atomic selector: re-renders ONLY this card when its own quantity changes
  const quantity = useCartStore(
    (s) => s.items.find((i) => i.productId === product.id)?.quantity ?? 0
  );
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const pushToast = useAuthStore((s) => s.pushToast);
  const language = useAuthStore((s) => s.language);
  const isEn = language === "en";

  const displayName = localizeProductName(product.name, language);
  const isSelected = quantity > 0;
  const unavailable =
    !product.isAvailable ||
    (typeof product.stockCount === "number" && product.stockCount <= 0);

  const handleAdd = () => {
    if (unavailable) return;
    addItem({
      productId: product.id,
      gameId: game.id,
      gameSlug: game.slug,
      gameName: game.name,
      topUpType: game.topUpType,
      productName: product.name,
      imageUrl: product.imageUrl || game.iconUrl,
      unitPriceVnd: product.priceVnd,
    });
    pushToast({
      title: isEn ? "Added to cart" : "Đã thêm vào giỏ",
      description: `${displayName} · ${formatVnd(product.priceVnd)}`,
      variant: "success",
    });
  };

  return (
    <div
      role="button"
      tabIndex={unavailable ? -1 : 0}
      aria-disabled={unavailable}
      onClick={handleAdd}
      onKeyDown={(e) => {
        if (!unavailable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleAdd();
        }
      }}
      className={`k3-card-perf group relative flex select-none flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition-[transform,border-color,background-color] duration-150 ease-out sm:p-3.5 ${
        unavailable
          ? "cursor-not-allowed border-white/5 bg-[#100D25]/55 opacity-55"
          : isSelected
            ? "cursor-pointer border-[#A855F7] bg-[#221948]"
            : "cursor-pointer border-white/[0.08] bg-[#15112C] hover:-translate-y-0.5 hover:border-[#8B5CF6]/70 hover:bg-[#1B1638]"
      }`}
    >
      {/* Selected count badge */}
      {isSelected && (
        <span className="font-tech absolute top-2 right-2 rounded-full bg-[#8B5CF6] px-2 py-0.5 text-[11px] font-semibold text-white">
          ×{quantity}
        </span>
      )}

      {/* Pack Image */}
      <div className="mx-auto mt-1 mb-2.5 flex h-16 w-16 items-center justify-center sm:mb-3 sm:h-[72px] sm:w-[72px]">
        <img
          src={product.imageUrl || game.iconUrl}
          alt={displayName}
          loading="lazy"
          decoding="async"
          width={72}
          height={72}
          className="h-full w-full rounded-xl object-contain"
        />
      </div>

      {/* Title + Single Clean Price */}
      <div className="flex flex-1 flex-col justify-between">
        <h3 className="font-heading line-clamp-2 text-xs font-medium leading-snug text-white sm:text-[13px]">
          {displayName}
        </h3>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span className="font-tech text-sm font-semibold text-[#C084FC]">
            {formatVnd(product.priceVnd)}
          </span>
          {unavailable && (
            <span className="text-[11px] font-medium text-[#A5A0B8]">
              {isEn ? "Out of stock" : "Hết hàng"}
            </span>
          )}
        </div>

        {/* Inline quantity stepper only when selected */}
        {isSelected && !unavailable && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-2.5 flex items-center justify-between rounded-lg border border-[#A855F7]/45 bg-[#0C091F] p-0.5"
          >
            <button
              type="button"
              onClick={() => updateQuantity(product.id, quantity - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10"
              aria-label={isEn ? "Decrease quantity" : "Giảm số lượng"}
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="font-tech text-xs font-semibold text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => updateQuantity(product.id, quantity + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-md bg-[#8B5CF6] text-white transition-colors hover:bg-[#A855F7]"
              aria-label={isEn ? "Increase quantity" : "Tăng số lượng"}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
});
