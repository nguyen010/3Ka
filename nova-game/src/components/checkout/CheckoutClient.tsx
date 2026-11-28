"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Fingerprint,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  Tag,
  ArrowRight,
  FlaskConical,
} from "lucide-react";
import { computeCartSummary, useCartStore } from "@/hooks/useCartStore";
import { useAuthStore } from "@/hooks/useAuthStore";
import { formatVnd, ORDER_STATUS_META } from "@/lib/format";
import { withBasePath } from "@/lib/asset";
import type { Order, PaymentMethodConfig, BankTransferInfo } from "@/types";

interface CheckoutClientProps {
  paymentMethods: PaymentMethodConfig[];
  bankInfo: BankTransferInfo;
  serversByGameId: Record<string, string[]>;
}

interface CheckoutFormValues {
  customerEmail: string;
  customerContact: string;
  gameUid: string;
  gameServer: string;
  loginAccountEmail: string;
  authWorkflowMethod: "OTP_ASSISTED" | "OFFICIAL_AUTH" | "TEMPORARY_SESSION";
  consentAccepted: boolean;
  customerNote: string;
  paymentMethod: "VNPAY" | "MOMO" | "ZALOPAY" | "BANK_TRANSFER" | "CARD";
}

export function CheckoutClient({
  paymentMethods,
  bankInfo,
  serversByGameId,
}: CheckoutClientProps) {
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const couponDiscountVnd = useCartStore((s) => s.couponDiscountVnd);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);
  const clearCart = useCartStore((s) => s.clearCart);

  const user = useAuthStore((s) => s.user);
  const pushToast = useAuthStore((s) => s.pushToast);

  const [couponInput, setCouponInput] = useState(couponCode);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [simulatingDemoWebhook, setSimulatingDemoWebhook] = useState(false);

  const primaryGame = items[0];
  const requiresLogin = items.some((i) => i.topUpType === "LOGIN");
  const topUpType: "LOGIN" | "UID" = requiresLogin ? "LOGIN" : "UID";
  const availableServers =
    (primaryGame && serversByGameId[primaryGame.gameId]) || [
      "Asia",
      "SEA",
      "America",
      "Europe",
    ];

  const enabledMethods = paymentMethods.filter((m) => m.isEnabled);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    defaultValues: {
      customerEmail: user?.email || "",
      customerContact: user?.phone || "",
      gameUid: "",
      gameServer: availableServers[0] || "Asia",
      loginAccountEmail: "",
      authWorkflowMethod: "OTP_ASSISTED",
      consentAccepted: false,
      customerNote: "",
      paymentMethod: enabledMethods[0]?.code || "VNPAY",
    },
  });

  useEffect(() => {
    if (user?.email) {
      setValue("customerEmail", user.email);
    }
  }, [user, setValue]);

  const selectedMethod = watch("paymentMethod");
  const summary = computeCartSummary(items, couponDiscountVnd);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponInput.trim(),
        subtotalVnd: summary.subtotalVnd,
      }),
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      setCoupon(data.couponCode, data.discountVnd, data.message);
      pushToast({ title: "Đã áp dụng mã", description: data.message, variant: "success" });
    } else {
      clearCoupon();
      pushToast({
        title: "Không thể áp dụng mã",
        description: data.message || "Mã không hợp lệ",
        variant: "error",
      });
    }
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    setServerError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          topUpType,
          customerEmail: values.customerEmail,
          customerContact: values.customerContact,
          gameUid: values.gameUid,
          gameServer: values.gameServer,
          loginAccountEmail: values.loginAccountEmail,
          authWorkflowMethod: values.authWorkflowMethod,
          consentAccepted: topUpType === "LOGIN" ? values.consentAccepted : true,
          customerNote: values.customerNote,
          paymentMethod: values.paymentMethod,
          couponCode: couponCode || couponInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Không thể tạo đơn hàng. Vui lòng kiểm tra thông tin.");
        return;
      }
      setCreatedOrder(data.order);
      clearCart();
      pushToast({
        title: `Đã tạo đơn hàng ${data.order.orderCode}`,
        description: "Đơn đang ở trạng thái Chờ thanh toán (Demo Mode).",
        variant: "success",
      });
    } catch {
      setServerError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTestDemoCallback = async () => {
    if (!createdOrder) return;
    setSimulatingDemoWebhook(true);
    try {
      const res = await fetch("/api/payments/demo-callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode: createdOrder.orderCode }),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setCreatedOrder(data.order);
        pushToast({
          title: "Đã chạy Demo Webhook thành công",
          description:
            "Trạng thái đơn chuyển sang Đang xử lý (chỉ mô phỏng thử nghiệm, không phải giao dịch tiền thật).",
          variant: "info",
        });
      }
    } finally {
      setSimulatingDemoWebhook(false);
    }
  };

  // Order Confirmation / Demo Payment Screen
  if (createdOrder) {
    const statusMeta = ORDER_STATUS_META[createdOrder.fulfillmentStatus];
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="k3-glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <div>
              <span className="font-tech inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-3 py-1 text-xs font-medium text-fuchsia-200">
                <FlaskConical className="h-3.5 w-3.5" />
                Chế độ thử nghiệm (Demo Mode)
              </span>
              <h1 className="font-heading mt-2.5 text-2xl font-bold text-white">
                Đơn hàng đã được khởi tạo
              </h1>
              <p className="mt-1 text-sm text-[#A5A0B8]">
                Mã đơn:{" "}
                <span className="font-mono font-bold text-[#C084FC]">
                  {createdOrder.orderCode}
                </span>
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold ${statusMeta.colorClass}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
              {statusMeta.label}
            </span>
          </div>

          {/* Transparent Demo Mode Notice */}
          <div className="mt-5 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
            <p className="flex items-center gap-2 font-bold text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              Lưu ý quan trọng: Chưa kết nối cổng thanh toán tiền thật
            </p>
            <p className="mt-1.5 text-amber-100/85">
              Hệ thống hiện đang vận hành ở chế độ <strong>Demo Mode</strong> để
              bạn kiểm thử luồng đặt hàng. Không có giao dịch tiền thật nào được
              trừ. Khi triển khai thật, xác nhận thanh toán sẽ được kiểm chứng
              phía máy chủ thông qua chữ ký webhook từ VNPay / MoMo / ZaloPay
              hoặc đối soát ngân hàng.
            </p>
          </div>

          {/* Order Items */}
          <div className="mt-5 rounded-2xl border border-white/10 bg-[#100D25]/80 p-4">
            <h3 className="font-heading text-xs font-semibold text-[#A5A0B8]">
              Chi tiết sản phẩm ({createdOrder.gameName} · {createdOrder.topUpType})
            </h3>
            <div className="mt-3 space-y-2 text-sm">
              {createdOrder.items.map((it) => (
                <div key={it.id} className="flex justify-between gap-2">
                  <span className="text-[#E2DCF7]">
                    {it.productName} × {it.quantity}
                  </span>
                  <span className="font-tech font-semibold text-white">
                    {formatVnd(it.subtotalVnd)}
                  </span>
                </div>
              ))}
              {createdOrder.couponDiscountVnd > 0 && (
                <div className="flex justify-between text-xs text-[#22C55E]">
                  <span>Mã giảm giá ({createdOrder.couponCode})</span>
                  <span className="font-tech">-{formatVnd(createdOrder.couponDiscountVnd)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-white/10 pt-3 text-base">
                <span className="font-heading font-semibold text-white">Tổng thanh toán</span>
                <span className="font-tech font-bold text-[#C084FC]">
                  {formatVnd(createdOrder.totalVnd)}
                </span>
              </div>
            </div>
          </div>

          {/* Bank Info Preview if Bank Transfer */}
          {createdOrder.paymentMethod === "BANK_TRANSFER" && (
            <div className="mt-4 rounded-2xl border border-[#8B5CF6]/30 bg-[#17132F]/70 p-4 text-xs text-[#E2DCF7]">
              <p className="font-bold text-white">
                Thông tin chuyển khoản cấu hình hiện tại:
              </p>
              <p className="mt-1">Ngân hàng: {bankInfo.bankName}</p>
              <p>Chủ tài khoản: {bankInfo.accountHolder}</p>
              <p>Số tài khoản: {bankInfo.accountNumber}</p>
              <p>
                Nội dung chuyển khoản:{" "}
                <strong className="text-[#C084FC]">
                  {bankInfo.transferNotePrefix} {createdOrder.orderCode}
                </strong>
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {createdOrder.fulfillmentStatus === "PENDING_PAYMENT" && (
              <button
                type="button"
                onClick={handleTestDemoCallback}
                disabled={simulatingDemoWebhook}
                className="k3-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold disabled:opacity-60"
              >
                <FlaskConical className="h-4 w-4" />
                {simulatingDemoWebhook
                  ? "Đang xác thực Demo Webhook..."
                  : "Thử nghiệm Webhook thanh toán (Demo Mode)"}
              </button>
            )}
            <Link
              href="/account"
              className="k3-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold"
            >
              Theo dõi đơn trong Tài khoản
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/games"
              className="rounded-xl border border-white/10 px-5 py-3 text-xs font-bold text-[#A5A0B8] hover:text-white"
            >
              Tiếp tục khám phá game
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="k3-glass rounded-3xl p-10">
          <h1 className="font-heading text-2xl font-bold text-white">
            Chưa có gói nạp nào trong giỏ hàng
          </h1>
          <p className="mt-2 text-sm font-normal text-[#A5A0B8]">
            Vui lòng chọn ít nhất một gói nạp game trước khi tiến hành thanh
            toán.
          </p>
          <Link
            href="/games"
            className="k3-btn-primary mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold"
          >
            Chọn tựa game ngay
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7">
        <span className="font-tech inline-flex items-center gap-1.5 text-xs font-medium text-[#C084FC]">
          <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" />
          Thanh toán an toàn
        </span>
        <h1 className="font-heading mt-1.5 text-3xl font-bold tracking-tight text-white">
          Thanh toán đơn hàng
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12"
      >
        {/* LEFT COLUMN: Customer Information */}
        <div className="space-y-6 lg:col-span-7">
          <div className="k3-glass rounded-3xl p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                {topUpType === "LOGIN" ? (
                  <KeyRound className="h-5 w-5 text-[#C084FC]" />
                ) : (
                  <Fingerprint className="h-5 w-5 text-[#EC4899]" />
                )}
                <h2 className="font-heading text-lg font-semibold text-white">
                  1. Thông tin nhận gói nạp ({topUpType})
                </h2>
              </div>
              <span className="rounded-full bg-[#8B5CF6]/20 px-3 py-1 text-xs font-bold text-[#E9D5FF]">
                {primaryGame?.gameName}
              </span>
            </div>

            {serverError && (
              <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3.5 text-xs font-semibold text-rose-200">
                {serverError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {topUpType === "LOGIN" && (
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                    Email / Tên tài khoản liên kết game *
                  </label>
                  <input
                    type="text"
                    {...register("loginAccountEmail", {
                      required: "Vui lòng nhập email hoặc username tài khoản game",
                    })}
                    placeholder="Ví dụ: rover@gmail.com (tài khoản HoYoverse / Kuro Games)"
                    className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                  />
                  {errors.loginAccountEmail && (
                    <p className="mt-1 text-xs text-rose-400">
                      {errors.loginAccountEmail.message}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                  UID nhân vật {topUpType === "UID" ? "*" : "(khuyến nghị)"}
                </label>
                <input
                  type="text"
                  {...register("gameUid", {
                    required:
                      topUpType === "UID"
                        ? "Vui lòng nhập UID chính xác"
                        : false,
                    minLength:
                      topUpType === "UID"
                        ? { value: 4, message: "UID tối thiểu 4 ký tự" }
                        : undefined,
                  })}
                  placeholder="Nhập UID trong game"
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                />
                {errors.gameUid && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.gameUid.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                  Máy chủ (Server) *
                </label>
                <select
                  {...register("gameServer", {
                    required: "Vui lòng chọn máy chủ",
                  })}
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white focus:border-[#A855F7] focus:outline-none"
                >
                  {availableServers.map((srv) => (
                    <option key={srv} value={srv} className="bg-[#100D25]">
                      {srv}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                  Email nhận hóa đơn & cập nhật *
                </label>
                <input
                  type="email"
                  {...register("customerEmail", {
                    required: "Vui lòng nhập email hợp lệ",
                  })}
                  placeholder="ban@email.com"
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                />
                {errors.customerEmail && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.customerEmail.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                  Thông tin liên hệ (Link Facebook / Zalo / SĐT) *
                </label>
                <input
                  type="text"
                  {...register("customerContact", {
                    required: "Vui lòng nhập Facebook / Zalo để nhân viên liên hệ",
                    minLength: {
                      value: 4,
                      message: "Thông tin liên hệ tối thiểu 4 ký tự",
                    },
                  })}
                  placeholder="FB: fb.com/tenban hoặc Zalo: 09xx..."
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-3 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                />
                {errors.customerContact && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.customerContact.message}
                  </p>
                )}
              </div>

              {/* Secure LOGIN workflow explanation — NO plaintext game password collection */}
              {topUpType === "LOGIN" && (
                <div className="space-y-3 rounded-2xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 p-4 sm:col-span-2">
                  <div className="flex items-start gap-2.5">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
                    <div className="text-xs leading-relaxed text-[#E2DCF7]">
                      <p className="font-bold text-white">
                        Quy trình bảo mật nạp LOGIN (Không lưu mật khẩu plaintext)
                      </p>
                      <p className="mt-1 text-[#A5A0B8]">
                        Để bảo vệ tài khoản game của bạn, 3KNapGame{" "}
                        <strong className="text-white">
                          không thu thập và không lưu trữ mật khẩu game dạng văn
                          bản thuần
                        </strong>{" "}
                        trên website. Sau khi đơn được tiếp nhận, đội ngũ 3K sẽ
                        liên hệ trực tiếp qua Facebook/Zalo của bạn để thực hiện
                        ủy quyền đăng nhập một lần hoặc xác thực mã OTP 6 số.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#C084FC]">
                      Chọn phương thức ủy quyền khi nạp
                    </label>
                    <select
                      {...register("authWorkflowMethod")}
                      className="w-full rounded-xl border border-white/15 bg-[#080817]/90 px-3.5 py-2.5 text-xs text-white focus:border-[#A855F7] focus:outline-none"
                    >
                      <option value="OTP_ASSISTED" className="bg-[#100D25]">
                        Xác thực qua mã OTP 6 số (Khuyên dùng – Bảo mật cao nhất)
                      </option>
                      <option value="OFFICIAL_AUTH" className="bg-[#100D25]">
                        Ủy quyền phiên đăng nhập chính thức qua liên hệ 1-1
                      </option>
                      <option value="TEMPORARY_SESSION" className="bg-[#100D25]">
                        Phiên đăng nhập tạm thời (đổi mật khẩu ngay sau khi hoàn tất)
                      </option>
                    </select>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#E2DCF7]">
                    <input
                      type="checkbox"
                      {...register("consentAccepted", {
                        required:
                          "Bạn cần xác nhận đồng ý quy trình nạp LOGIN an toàn",
                      })}
                      className="mt-0.5 h-4 w-4 rounded border-white/20 accent-[#8B5CF6]"
                    />
                    <span>
                      Tôi hiểu rõ quy trình nạp LOGIN, đồng ý ủy quyền cho đội
                      ngũ 3K truy cập đúng mục đích thực hiện gói nạp và cam kết
                      thông tin trên là chính xác. *
                    </span>
                  </label>
                  {errors.consentAccepted && (
                    <p className="text-xs text-rose-400">
                      {errors.consentAccepted.message}
                    </p>
                  )}
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-[#E2DCF7]">
                  Ghi chú thêm cho 3K (tùy chọn)
                </label>
                <textarea
                  rows={2}
                  {...register("customerNote")}
                  placeholder="Ví dụ: Cần xuất bill, khung giờ tiện nhận mã OTP..."
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 px-4 py-2.5 text-sm text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Payment Methods & Order Summary */}
        <div className="space-y-6 lg:col-span-5">
          {/* Payment Methods */}
          <div className="k3-glass rounded-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-heading flex items-center gap-2 text-lg font-semibold text-white">
                <CreditCard className="h-5 w-5 text-[#C084FC]" />
                2. Phương thức thanh toán
              </h2>
              <span className="font-tech rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-2.5 py-0.5 text-[11px] font-medium text-fuchsia-200">
                Demo Mode
              </span>
            </div>

            <div className="space-y-2.5">
              {enabledMethods.map((method) => {
                const active = selectedMethod === method.code;
                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                      active
                        ? "border-[#A855F7] bg-[#8B5CF6]/18 shadow-[0_0_20px_-6px_rgba(168,85,247,0.45)]"
                        : "border-white/10 bg-[#100D25]/70 hover:border-white/25"
                    }`}
                  >
                    <input
                      type="radio"
                      value={method.code}
                      {...register("paymentMethod")}
                      className="mt-1 accent-[#8B5CF6]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {method.name}
                        </span>
                        {method.badge && (
                          <span className="rounded-full bg-[#22C55E]/15 px-2 py-0.5 text-[10px] font-bold text-[#22C55E]">
                            {method.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#A5A0B8]">
                        {method.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Final Summary */}
          <div className="k3-glass rounded-3xl p-6">
            <h3 className="font-heading text-base font-semibold text-white">
              Tóm tắt đơn hàng ({summary.totalQuantity} gói)
            </h3>

            <div className="mt-3 max-h-48 space-y-2 overflow-y-auto border-b border-white/10 pb-3 text-xs">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-2.5"
                >
                  <img
                    src={withBasePath(
                      item.imageUrl || "/images/games/wuthering-waves/icon.jpg"
                    )}
                    alt={item.productName}
                    width={40}
                    height={40}
                    className="h-10 w-10 shrink-0 rounded-lg border border-white/10 bg-[#080817] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-white">
                      {item.productName}{" "}
                      <span className="font-tech text-[#C084FC]">×{item.quantity}</span>
                    </p>
                    <p className="text-[11px] text-[#A5A0B8]">{item.gameName}</p>
                  </div>
                  <span className="font-tech shrink-0 font-semibold text-white">
                    {formatVnd(item.unitPriceVnd * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Quick Coupon */}
            <div className="mt-3.5 flex gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#C084FC]" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Mã giảm giá (VD: 3KGAME5)"
                  className="w-full rounded-xl border border-white/15 bg-[#080817]/80 py-2 pr-3 pl-8 text-xs font-medium text-white placeholder-[#A5A0B8] focus:border-[#A855F7] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="k3-btn-secondary rounded-xl px-3.5 py-2 text-xs font-medium"
              >
                Áp dụng
              </button>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#A5A0B8]">
                <span>Tạm tính</span>
                <span className="font-tech font-medium text-white">
                  {formatVnd(summary.subtotalVnd)}
                </span>
              </div>
              {summary.couponDiscountVnd > 0 && (
                <div className="flex justify-between text-[#22C55E]">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mã {couponCode}
                  </span>
                  <span className="font-tech font-semibold">
                    -{formatVnd(summary.couponDiscountVnd)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-heading font-semibold text-white">
                  Tổng thanh toán
                </span>
                <span className="font-tech text-xl font-bold text-[#C084FC]">
                  {formatVnd(summary.finalTotalVnd)}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-[11px] leading-relaxed text-amber-100">
              <strong className="font-semibold">Demo Mode:</strong> Chưa cấu hình cổng thanh toán thật.
              Đơn hàng sẽ được tạo trên máy chủ ở trạng thái{" "}
              <em>Chờ thanh toán</em> để kiểm thử quy trình.
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="k3-btn-primary mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold disabled:opacity-65"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? "Đang xử lý đơn hàng..." : "Xác nhận thanh toán"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
