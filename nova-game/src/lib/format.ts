import type { OrderStatus, PaymentStatus } from "@/types";

export function formatVnd(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat("vi-VN").format(safe);
  return `${formatted} đ`;
}

export function formatCompactNumber(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(value);
}

export function formatDateTimeVi(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatDateVi(iso: string): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; dotClass: string }
> = {
  PENDING_PAYMENT: {
    label: "Chờ thanh toán",
    colorClass: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    dotClass: "bg-amber-400",
  },
  PAID: {
    label: "Đã thanh toán",
    colorClass: "bg-sky-500/15 text-sky-300 border-sky-400/30",
    dotClass: "bg-sky-400",
  },
  PROCESSING: {
    label: "Đang xử lý",
    colorClass: "bg-purple-500/15 text-purple-300 border-purple-400/30",
    dotClass: "bg-purple-400",
  },
  COMPLETED: {
    label: "Hoàn thành",
    colorClass: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    dotClass: "bg-emerald-400",
  },
  CANCELLED: {
    label: "Đã hủy",
    colorClass: "bg-rose-500/15 text-rose-300 border-rose-400/30",
    dotClass: "bg-rose-400",
  },
  REFUNDED: {
    label: "Hoàn tiền",
    colorClass: "bg-slate-500/15 text-slate-300 border-slate-400/30",
    dotClass: "bg-slate-400",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; colorClass: string }
> = {
  PENDING: {
    label: "Chưa thanh toán",
    colorClass: "text-amber-300 bg-amber-500/15 border-amber-400/30",
  },
  VERIFIED: {
    label: "Đã xác thực",
    colorClass: "text-emerald-300 bg-emerald-500/15 border-emerald-400/30",
  },
  DEMO_SIMULATED: {
    label: "Demo (Mô phỏng)",
    colorClass: "text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/30",
  },
  FAILED: {
    label: "Thất bại",
    colorClass: "text-rose-300 bg-rose-500/15 border-rose-400/30",
  },
  REFUNDED: {
    label: "Đã hoàn tiền",
    colorClass: "text-slate-300 bg-slate-500/15 border-slate-400/30",
  },
};
