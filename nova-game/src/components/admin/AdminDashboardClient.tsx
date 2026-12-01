"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Database,
  Gamepad2,
  Loader2,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { useAuthStore } from "@/hooks/useAuthStore";
import {
  formatDateTimeVi,
  formatVnd,
  ORDER_STATUS_META,
} from "@/lib/format";
import type {
  AuditLog,
  Game,
  GameCategory,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  SiteSettings,
  UserPublic,
} from "@/types";

interface AdminOverviewData {
  persistentStorage?: boolean;
  blobConnected?: boolean;
  stats: {
    totalRevenueVnd: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    registeredCustomers: number;
    popularGames: Array<{
      id: string;
      slug: string;
      name: string;
      topUpType: string;
      salesCount: number;
      iconUrl: string;
    }>;
  };
  gameCategories: GameCategory[];
  games: Game[];
  productCategories: ProductCategory[];
  products: Product[];
  orders: Order[];
  users: UserPublic[];
  settings: SiteSettings;
  auditLogs: AuditLog[];
}

export function AdminDashboardClient() {
  const router = useRouter();
  const pushToast = useAuthStore((s) => s.pushToast);
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loginIdent, setLoginIdent] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<
    "overview" | "orders" | "games" | "products" | "homepage" | "payments"
  >("overview");

  // Order filters
  const [orderQuery, setOrderQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");

  // Product management filter & new product form
  const [selectedGameId, setSelectedGameId] = useState<string>("");
  const [newProdName, setNewProdName] = useState("");
  const [newProdSku, setNewProdSku] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("100000");
  const [newProdOrigPrice, setNewProdOrigPrice] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");

  // New game form
  const [newGameName, setNewGameName] = useState("");
  const [newGameSlug, setNewGameSlug] = useState("");
  const [newGameType, setNewGameType] = useState<"LOGIN" | "UID">("UID");
  const [newGameDesc, setNewGameDesc] = useState("");

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setForbidden(true);
        setData(null);
        return;
      }
      const json = (await res.json()) as AdminOverviewData;
      setForbidden(false);
      setData(json);
      setSettingsDraft(json.settings);
      if (!selectedGameId && json.games.length > 0) {
        setSelectedGameId(json.games[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [selectedGameId]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const handleUploadImage = async (
    file: File,
    onSuccess: (url: string) => void,
    fieldKey: string
  ) => {
    setUploadingField(fieldKey);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        pushToast({
          title: "Tải ảnh thất bại",
          description: json.error,
          variant: "error",
        });
        return;
      }
      onSuccess(json.url);
      pushToast({
        title: "Đã tải ảnh lên thành công",
        description: json.url,
        variant: "success",
      });
    } finally {
      setUploadingField(null);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    fulfillmentStatus: OrderStatus
  ) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fulfillmentStatus }),
    });
    const json = await res.json();
    if (!res.ok) {
      pushToast({ title: "Lỗi cập nhật đơn", description: json.error, variant: "error" });
      return;
    }
    pushToast({
      title: `Đã cập nhật đơn ${json.order.orderCode}`,
      description: `Trạng thái mới: ${ORDER_STATUS_META[fulfillmentStatus].label}`,
      variant: "success",
    });
    fetchOverview();
  };

  const handleCreateGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const category =
      data.gameCategories.find((c) => c.topUpType === newGameType) ||
      data.gameCategories[0];
    const res = await fetch("/api/admin/games", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newGameName,
        slug: newGameSlug.toLowerCase(),
        topUpType: newGameType,
        categoryId: category.id,
        iconUrl: "/images/games/svg-zzz.svg",
        bannerUrl: "/images/promo-nebula.jpg",
        shortDescription: newGameDesc,
        isFeatured: false,
        isPopular: false,
        isActive: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      pushToast({ title: "Không thể thêm game", description: json.error, variant: "error" });
      return;
    }
    setNewGameName("");
    setNewGameSlug("");
    setNewGameDesc("");
    pushToast({ title: `Đã thêm game ${json.game.name}`, variant: "success" });
    fetchOverview();
  };

  const handleToggleGameFlag = async (
    game: Game,
    field: "isFeatured" | "isPopular" | "isActive"
  ) => {
    const res = await fetch("/api/admin/games", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: game.id, [field]: !game[field] }),
    });
    if (res.ok) {
      pushToast({ title: `Đã cập nhật ${game.name}`, variant: "success" });
      fetchOverview();
    }
  };

  const handleDeleteGame = async (game: Game) => {
    if (!confirm(`Xóa tựa game "${game.name}" cùng toàn bộ gói nạp?`)) return;
    const res = await fetch(`/api/admin/games?id=${game.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      pushToast({ title: `Đã xóa ${game.name}`, variant: "info" });
      fetchOverview();
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !selectedGameId) return;
    const prodCat = data.productCategories.find(
      (c) => c.gameId === selectedGameId
    );
    if (!prodCat) {
      pushToast({ title: "Game chưa có danh mục sản phẩm", variant: "error" });
      return;
    }
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gameId: selectedGameId,
        productCategoryId: prodCat.id,
        sku: newProdSku,
        name: newProdName,
        description: newProdDesc || "Gói nạp chính hãng xử lý nhanh bởi 3K",
        priceVnd: Number(newProdPrice),
        originalPriceVnd: newProdOrigPrice ? Number(newProdOrigPrice) : null,
        isAvailable: true,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      pushToast({ title: "Lỗi thêm gói nạp", description: json.error, variant: "error" });
      return;
    }
    setNewProdName("");
    setNewProdSku("");
    setNewProdDesc("");
    pushToast({ title: `Đã thêm gói ${json.product.name}`, variant: "success" });
    fetchOverview();
  };

  const handleQuickUpdateProduct = async (
    prod: Product,
    patch: Partial<Product>
  ) => {
    const res = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: prod.id, ...patch }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      pushToast({
        title: "Lưu giá thất bại",
        description: json.error || "Vui lòng thử lại hoặc đăng nhập lại.",
        variant: "error",
      });
      return;
    }
    pushToast({ title: `Đã lưu ${prod.name}`, variant: "success" });
    await fetchOverview();
    router.refresh();
  };

  const handleDeleteProduct = async (prod: Product) => {
    if (!confirm(`Xóa gói "${prod.name}"?`)) return;
    const res = await fetch(`/api/admin/products?id=${prod.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      pushToast({ title: `Đã xóa ${prod.name}`, variant: "info" });
      fetchOverview();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsDraft),
      });
      if (res.ok) {
        pushToast({
          title: "Đã lưu cấu hình 3KNapGame",
          description: "Trang chủ, hồ sơ 3K, QR Donate & thanh toán đã được cập nhật.",
          variant: "success",
        });
        fetchOverview();
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: loginIdent.trim(),
          password: loginPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Sai tài khoản hoặc mật khẩu.");
        return;
      }
      if (json.user?.role !== "ADMIN") {
        setLoginError("Tài khoản này không có quyền quản trị.");
        return;
      }
      setUser(json.user);
      setLoginPassword("");
      pushToast({
        title: "Đăng nhập Admin thành công",
        description: "Bạn đã có thể sửa giá, thêm hoặc xóa gói trực tiếp trên web!",
        variant: "success",
      });
      await fetchOverview();
      router.refresh();
    } catch {
      setLoginError("Không thể kết nối máy chủ xác thực.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogoutAdmin = async () => {
    await logout();
    setData(null);
    setForbidden(true);
    router.refresh();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#A5A0B8]">
        Đang kiểm tra phiên quản trị 3KNapGame...
      </div>
    );
  }

  if (forbidden || !data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-20">
        <div className="k3-glass k3-modal-in rounded-3xl border border-[#A855F7]/35 p-6 shadow-2xl sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A855F7]/40 bg-[#8B5CF6]/15 text-[#C084FC]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-heading mt-4 text-xl font-bold text-white sm:text-2xl">
              Đăng Nhập Quản Trị
            </h1>
            <p className="mt-1.5 text-xs text-[#A5A0B8]">
              Khu vực riêng tư dành cho chủ shop 3KNapGame.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            {loginError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {loginError}
              </div>
            )}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
                Tên đăng nhập
              </label>
              <input
                type="text"
                required
                autoComplete="username"
                value={loginIdent}
                onChange={(e) => setLoginIdent(e.target.value)}
                placeholder="Nhập tài khoản quản trị..."
                className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#E2DCF7]">
                Mật khẩu
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="k3-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold disabled:opacity-60"
            >
              {loginBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loginBusy ? "Đang xác thực..." : "Đăng nhập Admin"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredOrders = data.orders.filter((o) => {
    if (orderStatusFilter !== "ALL" && o.fulfillmentStatus !== orderStatusFilter)
      return false;
    const q = orderQuery.trim().toLowerCase();
    if (
      q &&
      !`${o.orderCode} ${o.customerEmail} ${o.customerContact} ${o.gameName}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  const gameProducts = data.products.filter((p) => p.gameId === selectedGameId);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold tracking-[0.22em] text-[#EC4899] uppercase">
            ✦ 3KNAPGAME COMMAND CENTER
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            Bảng Điều Khiển Quản Trị
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            {data.blobConnected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 font-semibold text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" />
                Vercel Blob: Đã kết nối (Lưu vĩnh viễn)
              </span>
            ) : data.persistentStorage ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/35 bg-[#8B5CF6]/15 px-3 py-1 font-semibold text-[#E9D5FF]">
                <Database className="h-3.5 w-3.5 text-[#C084FC]" />
                Local Storage (Đang chạy cục bộ)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 font-semibold text-amber-200">
                Chưa gắn Vercel Blob — sửa trên Vercel chưa lưu vĩnh viễn
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="k3-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
          >
            <Pencil className="h-4 w-4" />
            <span>Ra web sửa giá trực tiếp</span>
          </Link>
          <button
            type="button"
            onClick={fetchOverview}
            className="k3-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
          >
            <RefreshCw className="h-4 w-4" />
            Làm mới
          </button>
          <button
            type="button"
            onClick={handleLogoutAdmin}
            className="k3-press inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/25"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-7 flex flex-wrap gap-2">
        {(
          [
            { id: "overview", label: "Tổng quan", icon: BarChart3 },
            { id: "orders", label: `Đơn hàng (${data.orders.length})`, icon: ShoppingBag },
            { id: "games", label: `Tựa game (${data.games.length})`, icon: Gamepad2 },
            { id: "products", label: `Gói nạp (${data.products.length})`, icon: Package },
            { id: "homepage", label: "Trang chủ & QR 3K", icon: Settings },
            { id: "payments", label: "Thanh toán & Nhật ký", icon: CreditCard },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "border-[#A855F7] bg-[#8B5CF6] text-white shadow-lg"
                  : "border-white/10 bg-[#17132F]/80 text-[#A5A0B8] hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="k3-glass rounded-2xl p-5">
              <p className="text-xs text-[#A5A0B8]">Tổng doanh thu</p>
              <p className="mt-2 text-2xl font-extrabold text-[#C084FC]">
                {formatVnd(data.stats.totalRevenueVnd)}
              </p>
            </div>
            <div className="k3-glass rounded-2xl p-5">
              <p className="text-xs text-[#A5A0B8]">Tổng đơn hàng</p>
              <p className="mt-2 text-2xl font-extrabold text-white">
                {data.stats.totalOrders}
              </p>
            </div>
            <div className="k3-glass rounded-2xl p-5">
              <p className="text-xs text-[#A5A0B8]">Chờ / Đang xử lý</p>
              <p className="mt-2 text-2xl font-extrabold text-[#FBBF24]">
                {data.stats.pendingOrders}
              </p>
            </div>
            <div className="k3-glass rounded-2xl p-5">
              <p className="text-xs text-[#A5A0B8]">Đã hoàn thành</p>
              <p className="mt-2 text-2xl font-extrabold text-[#22C55E]">
                {data.stats.completedOrders}
              </p>
            </div>
            <div className="k3-glass rounded-2xl p-5">
              <p className="flex items-center gap-1 text-xs text-[#A5A0B8]">
                <Users className="h-3.5 w-3.5" /> Khách đăng ký
              </p>
              <p className="mt-2 text-2xl font-extrabold text-white">
                {data.stats.registeredCustomers}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Popular Games */}
            <div className="k3-glass rounded-3xl p-6 lg:col-span-6">
              <h2 className="text-base font-extrabold text-white">
                Top Tựa Game Phổ Biến
              </h2>
              <div className="mt-4 space-y-3">
                {data.stats.popularGames.map((g, idx) => (
                  <div
                    key={g.id}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#100D25]/70 p-3"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#8B5CF6]/20 text-xs font-extrabold text-[#C084FC]">
                      #{idx + 1}
                    </span>
                    <img
                      src={g.iconUrl}
                      alt={g.name}
                      className="h-10 w-10 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">
                        {g.name}
                      </p>
                      <p className="text-[11px] text-[#A5A0B8]">{g.topUpType}</p>
                    </div>
                    <span className="text-sm font-extrabold text-[#C084FC]">
                      {g.salesCount.toLocaleString("vi-VN")} lượt
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Audit Logs */}
            <div className="k3-glass rounded-3xl p-6 lg:col-span-6">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
                <Activity className="h-4 w-4 text-[#EC4899]" />
                Nhật Ký Hệ Thống (Audit Log)
              </h2>
              <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
                {data.auditLogs.slice(0, 12).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-white/10 bg-[#100D25]/70 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-[#C084FC]">
                        {log.action}
                      </span>
                      <span className="text-[11px] text-[#A5A0B8]">
                        {formatDateTimeVi(log.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#E2DCF7]">
                      {log.actorName} → {log.entityType} ({log.entityId})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS */}
      {activeTab === "orders" && (
        <div className="space-y-5">
          <div className="k3-glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C084FC]" />
              <input
                type="text"
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                placeholder="Tìm mã đơn, email khách hàng, game..."
                className="w-full rounded-xl border border-white/15 bg-[#080817]/80 py-2 pr-3 pl-9 text-xs text-white focus:border-[#A855F7] focus:outline-none"
              />
            </div>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2 text-xs text-white focus:border-[#A855F7] focus:outline-none"
            >
              <option value="ALL">Tất cả trạng thái</option>
              {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
                <option key={key} value={key} className="bg-[#100D25]">
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <div key={order.id} className="k3-glass rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <span className="font-mono text-sm font-extrabold text-[#C084FC]">
                      {order.orderCode}
                    </span>
                    <span className="ml-3 text-xs text-[#A5A0B8]">
                      {formatDateTimeVi(order.createdAt)}
                    </span>
                    {order.isDemoOrder && (
                      <span className="ml-2 rounded-full bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-bold text-fuchsia-200">
                        DEMO
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#A5A0B8]">Trạng thái:</span>
                    <select
                      value={order.fulfillmentStatus}
                      onChange={(e) =>
                        handleUpdateOrderStatus(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="rounded-xl border border-[#A855F7]/50 bg-[#080817] px-3 py-1.5 text-xs font-bold text-white focus:outline-none"
                    >
                      {Object.entries(ORDER_STATUS_META).map(([key, meta]) => (
                        <option key={key} value={key} className="bg-[#100D25]">
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-4 text-xs md:grid-cols-3">
                  <div className="space-y-1">
                    <p className="font-bold text-white">Thông tin khách hàng</p>
                    <p className="text-[#E2DCF7]">Email: {order.customerEmail}</p>
                    <p className="text-[#E2DCF7]">
                      Liên hệ: {order.customerContact}
                    </p>
                    {order.gameUid && (
                      <p className="text-[#C084FC]">UID: {order.gameUid}</p>
                    )}
                    {order.loginAccountEmail && (
                      <p className="text-[#C084FC]">
                        Tài khoản: {order.loginAccountEmail} ({order.authWorkflowMethod})
                      </p>
                    )}
                    <p className="text-[#A5A0B8]">Server: {order.gameServer}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-white">
                      Gói nạp ({order.gameName})
                    </p>
                    {order.items.map((it) => (
                      <p key={it.id} className="text-[#E2DCF7]">
                        • {it.productName} × {it.quantity} (
                        {formatVnd(it.subtotalVnd)})
                      </p>
                    ))}
                  </div>
                  <div className="space-y-1 md:text-right">
                    <p className="font-bold text-white">Thanh toán</p>
                    <p className="text-[#A5A0B8]">
                      Cổng: {order.paymentMethod} · {order.paymentStatus}
                    </p>
                    <p className="text-lg font-extrabold text-[#C084FC]">
                      {formatVnd(order.totalVnd)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: GAMES */}
      {activeTab === "games" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="k3-glass rounded-3xl p-6 lg:col-span-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
              <Plus className="h-4 w-4 text-[#C084FC]" />
              Thêm Tựa Game Mới
            </h2>
            <form onSubmit={handleCreateGame} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={newGameName}
                onChange={(e) => {
                  setNewGameName(e.target.value);
                  setNewGameSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, "")
                  );
                }}
                placeholder="Tên tựa game (VD: Solo Leveling: ARISE)"
                className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
              />
              <input
                type="text"
                required
                value={newGameSlug}
                onChange={(e) => setNewGameSlug(e.target.value)}
                placeholder="slug-url (vd: solo-leveling-arise)"
                className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#A855F7] focus:outline-none"
              />
              <select
                value={newGameType}
                onChange={(e) =>
                  setNewGameType(e.target.value as "LOGIN" | "UID")
                }
                className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white"
              >
                <option value="LOGIN" className="bg-[#100D25]">
                  LOGIN Top-Up
                </option>
                <option value="UID" className="bg-[#100D25]">
                  UID Top-Up
                </option>
              </select>
              <textarea
                rows={3}
                required
                value={newGameDesc}
                onChange={(e) => setNewGameDesc(e.target.value)}
                placeholder="Mô tả ngắn hiển thị trên thẻ game..."
                className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
              />
              <button
                type="submit"
                className="k3-btn-primary w-full rounded-xl py-3 text-xs font-extrabold"
              >
                Tạo tựa game
              </button>
            </form>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {data.games.map((g) => (
              <div
                key={g.id}
                className="k3-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={g.iconUrl}
                    alt={g.name}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-white">{g.name}</p>
                    <p className="text-xs text-[#A5A0B8]">
                      /games/{g.slug} · {g.topUpType}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleGameFlag(g, "isFeatured")}
                    className={`rounded-lg border px-2.5 py-1 font-bold ${
                      g.isFeatured
                        ? "border-[#A855F7] bg-[#8B5CF6]/25 text-white"
                        : "border-white/10 text-[#A5A0B8]"
                    }`}
                  >
                    Nổi bật
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleGameFlag(g, "isPopular")}
                    className={`rounded-lg border px-2.5 py-1 font-bold ${
                      g.isPopular
                        ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                        : "border-white/10 text-[#A5A0B8]"
                    }`}
                  >
                    HOT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleGameFlag(g, "isActive")}
                    className={`rounded-lg border px-2.5 py-1 font-bold ${
                      g.isActive
                        ? "border-[#22C55E]/50 bg-[#22C55E]/15 text-[#22C55E]"
                        : "border-rose-500/40 bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {g.isActive ? "Đang bật" : "Đang ẩn"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteGame(g)}
                    className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/15"
                    aria-label="Xóa game"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PRODUCTS */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="k3-glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#C084FC]">
                Chọn tựa game:
              </span>
              <select
                value={selectedGameId}
                onChange={(e) => setSelectedGameId(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#080817] px-4 py-2 text-xs font-bold text-white"
              >
                {data.games.map((g) => (
                  <option key={g.id} value={g.id} className="bg-[#100D25]">
                    {g.name} ({g.topUpType})
                  </option>
                ))}
              </select>
            </div>
            <span className="text-xs text-[#A5A0B8]">
              {gameProducts.length} gói nạp đang cấu hình
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Add Product Form */}
            <div className="k3-glass rounded-3xl p-6 lg:col-span-4">
              <h3 className="text-base font-extrabold text-white">
                Thêm Gói Nạp Mới
              </h3>
              <form onSubmit={handleCreateProduct} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="Tên gói nạp (VD: 6480 Lunites)"
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={newProdSku}
                  onChange={(e) => setNewProdSku(e.target.value.toUpperCase())}
                  placeholder="Mã SKU (VD: WUWA-NEW-PACK)"
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 font-mono text-xs text-white uppercase focus:border-[#A855F7] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    required
                    min={0}
                    step={500}
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="Giá bán (0 = Liên hệ)"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={newProdOrigPrice}
                    onChange={(e) => setNewProdOrigPrice(e.target.value)}
                    placeholder="Giá gốc (tùy chọn)"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Mô tả gói nạp..."
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                />
                <button
                  type="submit"
                  className="k3-btn-primary w-full rounded-xl py-3 text-xs font-extrabold"
                >
                  Thêm sản phẩm
                </button>
              </form>
            </div>

            {/* Product List with inline price edit */}
            <div className="space-y-3 lg:col-span-8">
              {gameProducts.map((p) => (
                <ProductAdminRow
                  key={p.id}
                  product={p}
                  onSave={handleQuickUpdateProduct}
                  onDelete={handleDeleteProduct}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: HOMEPAGE, OWNER 3K & DONATION QR */}
      {activeTab === "homepage" && settingsDraft && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Hero Settings */}
            <div className="k3-glass space-y-3.5 rounded-3xl p-6">
              <h2 className="text-base font-extrabold text-white">
                Hero Banner & Thông Báo
              </h2>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                  Tiêu đề Hero
                </label>
                <input
                  type="text"
                  value={settingsDraft.heroTitle}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                  Slogan Hero
                </label>
                <input
                  type="text"
                  value={settingsDraft.heroTagline}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      heroTagline: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                  Mô tả Hero
                </label>
                <textarea
                  rows={3}
                  value={settingsDraft.heroDescription}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      heroDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white"
                />
              </div>
            </div>

            {/* Owner 3K & Donation QR Settings */}
            <div className="k3-glass space-y-3.5 rounded-3xl p-6">
              <h2 className="text-base font-extrabold text-white">
                Hồ Sơ Chủ Shop (3K) & Mã QR Ủng Hộ
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                    Tên chủ shop
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.ownerName}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        ownerName: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                    Phụ đề
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.ownerSubtitle}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        ownerSubtitle: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                  Mô tả dịch vụ chính
                </label>
                <input
                  type="text"
                  value={settingsDraft.ownerDescription}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      ownerDescription: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#FBBF24]/30 bg-[#100D25]/80 p-3.5">
                <img
                  src={settingsDraft.donationQrUrl}
                  alt="QR Donate hiện tại"
                  className="h-20 w-20 rounded-xl bg-white p-1.5 object-contain"
                />
                <div className="flex-1 space-y-2">
                  <p className="text-xs font-bold text-[#FBBF24]">
                    Ảnh QR Ủng Hộ (Chỉ dùng ảnh thật tải lên)
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#FBBF24]/40 bg-[#FBBF24]/15 px-3.5 py-2 text-xs font-bold text-[#FBBF24] hover:bg-[#FBBF24]/25">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === "qr" ? "Đang tải lên..." : "Thay ảnh QR mới"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleUploadImage(
                            f,
                            (url) =>
                              setSettingsDraft((prev) =>
                                prev ? { ...prev, donationQrUrl: url } : prev
                              ),
                            "qr"
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Editable Social Media Links */}
          <div className="k3-glass rounded-3xl p-6">
            <h2 className="mb-4 text-base font-extrabold text-white">
              Liên Kết Mạng Xã Hội (Facebook, Page, YouTube, Discord, TikTok)
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {settingsDraft.socialLinks.map((soc, idx) => (
                <div
                  key={soc.id}
                  className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#100D25]/70 p-3"
                >
                  <span className="w-28 shrink-0 text-xs font-bold text-[#C084FC]">
                    {soc.label}
                  </span>
                  <input
                    type="url"
                    value={soc.url}
                    onChange={(e) => {
                      const next = [...settingsDraft.socialLinks];
                      next[idx] = { ...soc, url: e.target.value };
                      setSettingsDraft({ ...settingsDraft, socialLinks: next });
                    }}
                    className="flex-1 rounded-lg border border-white/10 bg-[#080817] px-3 py-1.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="k3-btn-primary inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-extrabold"
          >
            <Save className="h-4 w-4" />
            {savingSettings ? "Đang lưu cấu hình..." : "Lưu thay đổi Trang Chủ & 3K"}
          </button>
        </form>
      )}

      {/* TAB 6: PAYMENTS & BANK CONFIG */}
      {activeTab === "payments" && settingsDraft && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="k3-glass rounded-3xl p-6">
              <h2 className="mb-4 text-base font-extrabold text-white">
                Bật / Tắt Phương Thức Thanh Toán
              </h2>
              <div className="space-y-3">
                {settingsDraft.paymentMethods.map((pm, idx) => (
                  <label
                    key={pm.id}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#100D25]/70 p-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{pm.name}</p>
                      <p className="text-xs text-[#A5A0B8]">
                        Mã: {pm.code} · Chế độ: {pm.mode}
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={pm.isEnabled}
                      onChange={(e) => {
                        const next = [...settingsDraft.paymentMethods];
                        next[idx] = { ...pm, isEnabled: e.target.checked };
                        setSettingsDraft({
                          ...settingsDraft,
                          paymentMethods: next,
                        });
                      }}
                      className="h-5 w-5 accent-[#8B5CF6]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="k3-glass space-y-3.5 rounded-3xl p-6">
              <h2 className="text-base font-extrabold text-white">
                Thông Tin Chuyển Khoản Ngân Hàng
              </h2>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                  Tên ngân hàng
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankInfo.bankName}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankInfo: {
                        ...settingsDraft.bankInfo,
                        bankName: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                  Số tài khoản
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankInfo.accountNumber}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankInfo: {
                        ...settingsDraft.bankInfo,
                        accountNumber: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A5A0B8]">
                  Chủ tài khoản
                </label>
                <input
                  type="text"
                  value={settingsDraft.bankInfo.accountHolder}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      bankInfo: {
                        ...settingsDraft.bankInfo,
                        accountHolder: e.target.value,
                      },
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="k3-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-extrabold"
              >
                <Save className="h-4 w-4" />
                Lưu cấu hình thanh toán
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function ProductAdminRow({
  product,
  onSave,
  onDelete,
}: {
  product: Product;
  onSave: (p: Product, patch: Partial<Product>) => void;
  onDelete: (p: Product) => void;
}) {
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(String(product.priceVnd));
  const [available, setAvailable] = useState(product.isAvailable);

  useEffect(() => {
    setName(product.name);
    setPrice(String(product.priceVnd));
    setAvailable(product.isAvailable);
  }, [product.name, product.priceVnd, product.isAvailable]);

  return (
    <div className="k3-glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-xs font-mono text-[#C084FC]">{product.sku}</p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label="Tên gói"
          className="w-full max-w-sm rounded-xl border border-white/15 bg-[#080817] px-3 py-1.5 text-xs font-bold text-white"
        />
        <p className="text-xs text-[#A5A0B8]">
          Giá hiện tại:{" "}
          {product.priceVnd > 0 ? formatVnd(product.priceVnd) : "Liên hệ"}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          min={0}
          step={500}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          aria-label="Giá VND"
          className="w-32 rounded-xl border border-white/15 bg-[#080817] px-3 py-1.5 text-xs font-bold text-white"
        />
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-[#E2DCF7]">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
            className="accent-[#22C55E]"
          />
          Còn hàng
        </label>
        <button
          type="button"
          onClick={() =>
            onSave(product, {
              name: name.trim() || product.name,
              priceVnd: Math.max(0, Number(price) || 0),
              isAvailable: available,
            })
          }
          className="k3-btn-secondary rounded-xl px-3 py-1.5 text-xs font-bold"
        >
          Lưu
        </button>
        <button
          type="button"
          onClick={() => onDelete(product)}
          className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/15"
          aria-label="Xóa sản phẩm"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
