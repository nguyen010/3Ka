import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const metadata: Metadata = {
  title: "Giỏ Hàng",
  description: "Xem lại các gói nạp game và áp dụng mã giảm giá tại 3Knapgame.",
};

export default function CartPage() {
  return <CartPageClient />;
}
