"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemClient } from "@/types";

interface CartState {
  items: CartItemClient[];
  couponCode: string;
  couponDiscountVnd: number;
  couponMessage: string;
  isDrawerOpen: boolean;
  lastAddedId: string | null;
  addItem: (item: Omit<CartItemClient, "quantity">, qty?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  setCoupon: (code: string, discountVnd: number, message: string) => void;
  clearCoupon: () => void;
  setDrawerOpen: (open: boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      couponCode: "",
      couponDiscountVnd: 0,
      couponMessage: "",
      isDrawerOpen: false,
      lastAddedId: null,
      addItem: (item, qty = 1) =>
        set((state) => {
          const safeQty = Math.max(1, Math.min(50, Math.floor(qty)));
          const existing = state.items.find((i) => i.productId === item.productId);
          const nextItems = existing
            ? state.items.map((i) =>
                i.productId === item.productId
                  ? {
                      ...i,
                      imageUrl: item.imageUrl || i.imageUrl,
                      quantity: Math.min(50, i.quantity + safeQty),
                    }
                  : i
              )
            : [...state.items, { ...item, quantity: safeQty }];
          return {
            items: nextItems,
            lastAddedId: item.productId,
            couponCode: "",
            couponDiscountVnd: 0,
            couponMessage: "",
          };
        }),
      updateQuantity: (productId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((i) => i.productId !== productId),
              couponCode: "",
              couponDiscountVnd: 0,
              couponMessage: "",
            };
          }
          const clamped = Math.min(50, Math.max(1, Math.floor(quantity)));
          return {
            items: state.items.map((i) =>
              i.productId === productId ? { ...i, quantity: clamped } : i
            ),
            couponCode: "",
            couponDiscountVnd: 0,
            couponMessage: "",
          };
        }),
      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
          couponCode: "",
          couponDiscountVnd: 0,
          couponMessage: "",
        })),
      clearCart: () =>
        set({
          items: [],
          couponCode: "",
          couponDiscountVnd: 0,
          couponMessage: "",
        }),
      setCoupon: (couponCode, couponDiscountVnd, couponMessage) =>
        set({ couponCode, couponDiscountVnd, couponMessage }),
      clearCoupon: () =>
        set({ couponCode: "", couponDiscountVnd: 0, couponMessage: "" }),
      setDrawerOpen: (isDrawerOpen) => set({ isDrawerOpen }),
    }),
    {
      name: "3k-game-cart-v1",
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
        couponDiscountVnd: state.couponDiscountVnd,
        couponMessage: state.couponMessage,
      }),
    }
  )
);

export function computeCartSummary(
  items: CartItemClient[],
  couponDiscountVnd: number
) {
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalVnd = items.reduce(
    (sum, i) => sum + i.unitPriceVnd * i.quantity,
    0
  );
  const productDiscountVnd = items.reduce((sum, i) => {
    if (i.originalPriceVnd && i.originalPriceVnd > i.unitPriceVnd) {
      return sum + (i.originalPriceVnd - i.unitPriceVnd) * i.quantity;
    }
    return sum;
  }, 0);
  const safeCoupon = Math.min(couponDiscountVnd, subtotalVnd);
  const finalTotalVnd = Math.max(0, subtotalVnd - safeCoupon);

  return {
    totalQuantity,
    subtotalVnd,
    productDiscountVnd,
    couponDiscountVnd: safeCoupon,
    finalTotalVnd,
  };
}
