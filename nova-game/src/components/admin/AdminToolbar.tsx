"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Eye,
  LayoutDashboard,
  LogOut,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";

export function AdminToolbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const adminEditMode = useAuthStore((s) => s.adminEditMode);
  const toggleAdminEditMode = useAuthStore((s) => s.toggleAdminEditMode);
  const logout = useAuthStore((s) => s.logout);

  // Regular visitors see ZERO admin DOM
  if (!user || user.role !== "ADMIN") return null;

  const isOnAdminPage = pathname === "/admin";

  const handleLogout = async () => {
    await logout();
    router.refresh();
  };

  return (
    <div
      role="region"
      aria-label="Thanh điều khiển Admin"
      className="k3-glass k3-item-in fixed bottom-4 left-4 z-[70] flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#A855F7]/55 px-2.5 py-2 shadow-[0_12px_36px_-8px_rgba(139,92,246,0.55)] backdrop-blur-md sm:gap-2 sm:px-3"
    >
      <div className="flex items-center gap-1.5 px-1.5 text-xs font-bold text-[#E9D5FF]">
        <span className="h-2 w-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]" />
        <ShieldCheck className="h-3.5 w-3.5 text-[#C084FC]" />
        <span className="hidden sm:inline">Admin</span>
      </div>

      {!isOnAdminPage && (
        <button
          type="button"
          onClick={toggleAdminEditMode}
          className={`k3-press inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
            adminEditMode
              ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-sm"
              : "border-white/15 bg-white/5 text-[#D4CEE6] hover:bg-white/10 hover:text-white"
          }`}
          title={
            adminEditMode
              ? "Đang bật nút Sửa / Thêm / Xóa trực tiếp trên web"
              : "Đang xem như khách thường — bấm để bật lại chế độ sửa"
          }
        >
          {adminEditMode ? (
            <>
              <Pencil className="h-3 w-3" />
              <span>Sửa trực tiếp: BẬT</span>
            </>
          ) : (
            <>
              <Eye className="h-3 w-3" />
              <span>Xem như khách</span>
            </>
          )}
        </button>
      )}

      {isOnAdminPage ? (
        <Link
          href="/"
          className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-[#A855F7]/50 bg-[#8B5CF6]/20 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#8B5CF6]/35"
        >
          <Pencil className="h-3 w-3 text-[#C084FC]" />
          <span>Ra web sửa giá</span>
        </Link>
      ) : (
        <Link
          href="/admin"
          className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-[#E2DCF7] hover:bg-white/10 hover:text-white"
        >
          <LayoutDashboard className="h-3 w-3 text-[#C084FC]" />
          <span>Quản trị</span>
        </Link>
      )}

      <button
        type="button"
        onClick={handleLogout}
        className="k3-press inline-flex items-center gap-1 rounded-xl border border-rose-500/35 bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
        aria-label="Đăng xuất Admin"
        title="Đăng xuất khỏi chế độ Admin"
      >
        <LogOut className="h-3 w-3" />
        <span className="hidden sm:inline">Đăng xuất</span>
      </button>
    </div>
  );
}
