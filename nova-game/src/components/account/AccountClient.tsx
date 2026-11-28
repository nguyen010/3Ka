"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  CreditCard,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Package,
  Search,
  Send,
  ShieldCheck,
  User as UserIcon,
  Wallet,
} from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";
import {
  formatDateTimeVi,
  formatVnd,
  ORDER_STATUS_META,
  PAYMENT_STATUS_META,
} from "@/lib/format";
import type {
  NotificationItem,
  Order,
  SupportTicket,
  TransactionRecord,
} from "@/types";

export function AccountClient() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);
  const pushToast = useAuthStore((s) => s.pushToast);

  const [authTab, setAuthTab] = useState<"login" | "register" | "reset">("login");
  const [dashTab, setDashTab] = useState<
    "orders" | "transactions" | "notifications" | "tickets"
  >("orders");

  // Auth inputs
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [demoTokenHint, setDemoTokenHint] = useState("");
  const [authError, setAuthError] = useState("");
  const [busy, setBusy] = useState(false);

  // Guest order lookup
  const [lookupCode, setLookupCode] = useState("");
  const [lookupResult, setLookupResult] = useState<Partial<Order> | null>(null);
  const [lookupError, setLookupError] = useState("");

  // Authenticated account data
  const [orders, setOrders] = useState<Order[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  // New Ticket form
  const [ticketOrderCode, setTicketOrderCode] = useState("");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [sendingTicket, setSendingTicket] = useState(false);

  const loadAccountData = useCallback(async () => {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setUser(data.user ?? null);
    setOrders(data.orders ?? []);
    setTransactions(data.transactions ?? []);
    setNotifications(data.notifications ?? []);
    setTickets(data.tickets ?? []);
  }, [setUser]);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Đăng nhập thất bại.");
        return;
      }
      await loadAccountData();
      pushToast({
        title: `Chào mừng ${data.user.fullName}!`,
        description: "Bạn đã đăng nhập thành công vào 3Knapgame.",
        variant: "success",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          username,
          email: regEmail,
          phone,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Không thể đăng ký.");
        return;
      }
      await loadAccountData();
      pushToast({
        title: "Tạo tài khoản thành công",
        description: "Chào mừng thành viên mới của 3Knapgame!",
        variant: "success",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setBusy(true);
    try {
      const payload = resetToken
        ? { token: resetToken, newPassword }
        : { email: resetEmail };
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Lỗi khôi phục mật khẩu.");
        return;
      }
      if (data.demoResetToken) {
        setDemoTokenHint(data.demoResetToken);
        setResetToken(data.demoResetToken);
        pushToast({
          title: "Đã tạo mã khôi phục",
          description: data.message,
          variant: "info",
        });
      } else {
        setDemoTokenHint("");
        setResetToken("");
        setNewPassword("");
        setAuthTab("login");
        pushToast({
          title: "Đổi mật khẩu thành công",
          description: data.message,
          variant: "success",
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLookupOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError("");
    setLookupResult(null);
    if (!lookupCode.trim()) return;
    const res = await fetch(
      `/api/orders?code=${encodeURIComponent(lookupCode.trim())}`
    );
    const data = await res.json();
    if (!res.ok) {
      setLookupError(data.error || "Không tìm thấy mã đơn hàng.");
      return;
    }
    setLookupResult(data.order);
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTicket(true);
    try {
      const res = await fetch("/api/account/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode: ticketOrderCode,
          subject: ticketSubject,
          message: ticketMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Không thể gửi yêu cầu",
          description: data.error,
          variant: "error",
        });
        return;
      }
      setTicketOrderCode("");
      setTicketSubject("");
      setTicketMessage("");
      await loadAccountData();
      pushToast({
        title: `Đã gửi Ticket ${data.ticket.ticketCode}`,
        description: "Đội ngũ 3K sẽ phản hồi bạn trong thời gian sớm nhất.",
        variant: "success",
      });
    } finally {
      setSendingTicket(false);
    }
  };

  // Unauthenticated view: Auth Forms + Guest Order Tracking
  if (!user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Auth Card */}
          <div className="k3-glass rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div className="mb-6 flex gap-2 rounded-2xl bg-[#080817]/70 p-1.5">
              {(
                [
                  { id: "login", label: "Đăng nhập" },
                  { id: "register", label: "Đăng ký" },
                  { id: "reset", label: "Quên mật khẩu" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setAuthTab(t.id);
                    setAuthError("");
                  }}
                  className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition ${
                    authTab === t.id
                      ? "bg-[#8B5CF6] text-white shadow-lg"
                      : "text-[#A5A0B8] hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {authError && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs font-semibold text-rose-200">
                {authError}
              </div>
            )}

            {authTab === "login" && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                    Email hoặc tên đăng nhập
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="gamer@3kgame.vn"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                    Mật khẩu
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="k3-btn-primary w-full rounded-2xl py-3.5 text-sm font-extrabold disabled:opacity-60"
                >
                  {busy ? "Đang xác thực..." : "Đăng nhập tài khoản"}
                </button>

                {/* Quick Demo Account Fillers for Easy Local Testing */}
                <div className="rounded-2xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4 text-xs">
                  <p className="font-bold text-[#E9D5FF]">
                    Tài khoản dùng thử cục bộ (Test nhanh):
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier("gamer@3kgame.vn");
                        setPassword("3KGameUser@2026");
                      }}
                      className="rounded-xl border border-white/15 bg-[#080817]/80 px-3 py-2 font-semibold text-white transition hover:border-[#C084FC]"
                    >
                      Điền Khách hàng (gamer@3kgame.vn)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIdentifier("admin@3kgame.vn");
                        setPassword("3KGameAdmin@2026");
                      }}
                      className="rounded-xl border border-[#EC4899]/40 bg-[#EC4899]/15 px-3 py-2 font-semibold text-pink-200 transition hover:bg-[#EC4899]/25"
                    >
                      Điền Quản trị viên (admin@3kgame.vn)
                    </button>
                  </div>
                </div>
              </form>
            )}

            {authTab === "register" && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                      Họ và tên *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                      Tên đăng nhập *
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="rover2026"
                      className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="ban@email.com"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                    Số điện thoại / Zalo (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                    Mật khẩu (tối thiểu 8 ký tự) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 8 ký tự"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="k3-btn-primary w-full rounded-2xl py-3.5 text-sm font-extrabold disabled:opacity-60"
                >
                  {busy ? "Đang tạo tài khoản..." : "Đăng ký ngay"}
                </button>
              </form>
            )}

            {authTab === "reset" && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                    Email đã đăng ký
                  </label>
                  <input
                    type="email"
                    required={!resetToken}
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="gamer@3kgame.vn"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                {demoTokenHint && (
                  <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-3 text-xs text-emerald-200">
                    Mã khôi phục Demo:{" "}
                    <strong className="font-mono">{demoTokenHint}</strong>
                  </div>
                )}
                {resetToken && (
                  <>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                        Mã khôi phục
                      </label>
                      <input
                        type="text"
                        value={resetToken}
                        onChange={(e) => setResetToken(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-2.5 font-mono text-xs text-white focus:border-[#A855F7] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                        Mật khẩu mới (tối thiểu 8 ký tự)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                      />
                    </div>
                  </>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="k3-btn-primary w-full rounded-2xl py-3 text-sm font-extrabold"
                >
                  {resetToken ? "Xác nhận đặt lại mật khẩu" : "Gửi mã khôi phục"}
                </button>
              </form>
            )}
          </div>

          {/* Right: Guest Order Tracking */}
          <div className="k3-glass flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#C084FC] uppercase">
                <Search className="h-3.5 w-3.5" />
                Tra cứu đơn nhanh
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-white">
                Kiểm Tra Trạng Thái Đơn Hàng
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A5A0B8]">
                Nhập mã đơn hàng (ví dụ: <code>3KGAME-20261126-8421</code>) để xem
                tiến độ nạp ngay cả khi chưa đăng nhập.
              </p>

              <form onSubmit={handleLookupOrder} className="mt-5 flex gap-2">
                <input
                  type="text"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                  placeholder="3KGAME-20261126-8421"
                  className="flex-1 rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 font-mono text-xs text-white uppercase focus:border-[#A855F7] focus:outline-none"
                />
                <button
                  type="submit"
                  className="k3-btn-secondary rounded-xl px-4 py-2.5 text-xs font-bold"
                >
                  Tra cứu
                </button>
              </form>

              {lookupError && (
                <p className="mt-3 text-xs font-semibold text-rose-400">
                  {lookupError}
                </p>
              )}

              {lookupResult && (
                <div className="mt-4 rounded-2xl border border-[#8B5CF6]/35 bg-[#100D25]/90 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#C084FC]">
                      {lookupResult.orderCode}
                    </span>
                    {lookupResult.fulfillmentStatus && (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          ORDER_STATUS_META[lookupResult.fulfillmentStatus]
                            .colorClass
                        }`}
                      >
                        {
                          ORDER_STATUS_META[lookupResult.fulfillmentStatus]
                            .label
                        }
                      </span>
                    )}
                  </div>
                  <p className="mt-2 font-semibold text-white">
                    {lookupResult.gameName} ({lookupResult.topUpType})
                  </p>
                  {typeof lookupResult.totalVnd === "number" && (
                    <p className="mt-1 text-[#A5A0B8]">
                      Tổng tiền:{" "}
                      <strong className="text-white">
                        {formatVnd(lookupResult.totalVnd)}
                      </strong>
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-[#100D25]/60 p-4 text-xs text-[#A5A0B8]">
              <p className="flex items-center gap-1.5 font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
                Bảo mật tài khoản chuẩn quốc tế
              </p>
              <p className="mt-1 leading-relaxed">
                Phiên đăng nhập sử dụng cookie HttpOnly ký số HMAC-SHA256 và mật
                khẩu được băm scrypt một chiều.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Customer Dashboard
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Profile Banner */}
      <div className="k3-glass mb-8 flex flex-col justify-between gap-6 rounded-3xl p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl || "/images/owner-badge.png"}
            alt={user.fullName}
            className="h-16 w-16 rounded-2xl border-2 border-[#A855F7]/60 object-cover"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-white sm:text-2xl">
                {user.fullName}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                  user.role === "ADMIN"
                    ? "bg-[#EC4899]/20 text-pink-200"
                    : "bg-[#8B5CF6]/20 text-[#C084FC]"
                }`}
              >
                {user.role}
              </span>
            </div>
            <p className="text-xs text-[#A5A0B8]">
              @{user.username} · {user.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-[#8B5CF6]/35 bg-[#100D25]/90 px-4 py-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#A5A0B8]">
              <Wallet className="h-3.5 w-3.5 text-[#C084FC]" />
              Số dư ví 3Knapgame
            </p>
            <p className="text-lg font-extrabold text-[#C084FC]">
              {formatVnd(user.walletBalance)}
            </p>
          </div>

          {user.role === "ADMIN" && (
            <Link
              href="/admin"
              className="k3-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold"
            >
              <LayoutDashboard className="h-4 w-4" />
              Mở Admin Dashboard
            </Link>
          )}

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Dashboard Navigation Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { id: "orders", label: `Đơn hàng (${orders.length})`, icon: Package },
            {
              id: "transactions",
              label: `Giao dịch ví (${transactions.length})`,
              icon: CreditCard,
            },
            {
              id: "notifications",
              label: `Thông báo (${notifications.length})`,
              icon: Bell,
            },
            {
              id: "tickets",
              label: `Hỗ trợ (${tickets.length})`,
              icon: HelpCircle,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDashTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                dashTab === tab.id
                  ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-lg"
                  : "border-white/10 bg-[#17132F]/75 text-[#A5A0B8] hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Orders */}
      {dashTab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="k3-glass rounded-3xl p-10 text-center">
              <p className="text-base font-bold text-white">
                Bạn chưa có đơn hàng nào
              </p>
              <Link
                href="/games"
                className="k3-btn-primary mt-4 inline-flex rounded-xl px-5 py-2.5 text-xs font-bold"
              >
                Khám phá kho game
              </Link>
            </div>
          ) : (
            orders.map((order) => {
              const st = ORDER_STATUS_META[order.fulfillmentStatus];
              const pst = PAYMENT_STATUS_META[order.paymentStatus];
              return (
                <div
                  key={order.id}
                  className="k3-glass rounded-2xl p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <span className="font-mono text-sm font-extrabold text-[#C084FC]">
                        {order.orderCode}
                      </span>
                      <span className="ml-3 text-xs text-[#A5A0B8]">
                        {formatDateTimeVi(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${pst.colorClass}`}
                      >
                        {pst.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold ${st.colorClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dotClass}`} />
                        {st.label}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-12">
                    <div className="space-y-1.5 md:col-span-8">
                      <p className="text-xs font-bold text-white">
                        {order.gameName} ({order.topUpType}) · Server:{" "}
                        {order.gameServer}
                      </p>
                      {order.items.map((it) => (
                        <p key={it.id} className="text-xs text-[#E2DCF7]">
                          • {it.productName} × {it.quantity} —{" "}
                          <span className="font-semibold">
                            {formatVnd(it.subtotalVnd)}
                          </span>
                        </p>
                      ))}
                    </div>
                    <div className="flex flex-col justify-end text-right md:col-span-4">
                      <p className="text-xs text-[#A5A0B8]">
                        Phương thức: {order.paymentMethod}
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-white">
                        {formatVnd(order.totalVnd)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 2: Transactions */}
      {dashTab === "transactions" && (
        <div className="k3-glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-[#100D25]/90 text-[#A5A0B8] uppercase">
                <tr>
                  <th className="px-5 py-3.5">Thời gian</th>
                  <th className="px-5 py-3.5">Loại</th>
                  <th className="px-5 py-3.5">Mô tả</th>
                  <th className="px-5 py-3.5 text-right">Biến động</th>
                  <th className="px-5 py-3.5 text-right">Số dư sau</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-[#A5A0B8]"
                    >
                      Chưa có biến động số dư ví.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 text-[#A5A0B8]">
                        {formatDateTimeVi(tx.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#C084FC]">
                        {tx.type}
                      </td>
                      <td className="px-5 py-3.5 text-white">
                        {tx.description}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-extrabold ${
                          tx.amountVnd >= 0 ? "text-[#22C55E]" : "text-rose-400"
                        }`}
                      >
                        {tx.amountVnd >= 0 ? "+" : ""}
                        {formatVnd(tx.amountVnd)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-white">
                        {formatVnd(tx.balanceAfterVnd)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Notifications */}
      {dashTab === "notifications" && (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="k3-glass flex items-start justify-between gap-4 rounded-2xl p-4"
            >
              <div>
                <p className="text-sm font-bold text-white">{n.title}</p>
                <p className="mt-1 text-xs text-[#A5A0B8]">{n.message}</p>
                <p className="mt-1.5 text-[11px] text-[#A5A0B8]/70">
                  {formatDateTimeVi(n.createdAt)}
                </p>
              </div>
              {!n.isRead && (
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#EC4899]" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Support Tickets */}
      {dashTab === "tickets" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="k3-glass rounded-3xl p-6 lg:col-span-5">
            <h2 className="text-base font-extrabold text-white">
              Tạo Yêu Cầu Hỗ Trợ Mới
            </h2>
            <form onSubmit={handleSubmitTicket} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                  Mã đơn hàng liên quan (tùy chọn)
                </label>
                <input
                  type="text"
                  value={ticketOrderCode}
                  onChange={(e) => setTicketOrderCode(e.target.value)}
                  placeholder="3KGAME-2026..."
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                  Chủ đề *
                </label>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Ví dụ: Xin bill giao dịch / Hỗ trợ đơn nạp"
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#E2DCF7]">
                  Nội dung chi tiết *
                </label>
                <textarea
                  rows={4}
                  required
                  value={ticketMessage}
                  onChange={(e) => setTicketMessage(e.target.value)}
                  placeholder="Mô tả chi tiết vấn đề cần 3K hỗ trợ..."
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={sendingTicket}
                className="k3-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {sendingTicket ? "Đang gửi..." : "Gửi yêu cầu hỗ trợ"}
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {tickets.length === 0 ? (
              <div className="k3-glass rounded-3xl p-8 text-center text-sm text-[#A5A0B8]">
                Bạn chưa gửi yêu cầu hỗ trợ nào.
              </div>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className="k3-glass rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#C084FC]">
                      {t.ticketCode}
                    </span>
                    <span className="rounded-full bg-[#8B5CF6]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#E9D5FF]">
                      {t.status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-white">
                    {t.subject}
                  </h3>
                  <p className="mt-1 text-xs text-[#A5A0B8]">{t.message}</p>
                  {t.adminReply && (
                    <div className="mt-3 rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-3 text-xs text-emerald-100">
                      <p className="flex items-center gap-1.5 font-bold text-[#22C55E]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Phản hồi từ 3K:
                      </p>
                      <p className="mt-1">{t.adminReply}</p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
