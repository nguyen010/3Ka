import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Quản Trị Hệ Thống",
  description: "Bảng điều khiển quản trị 3KNapGame – Games, Gói nạp, Đơn hàng, Trang chủ & Thanh toán.",
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
