import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Họ tên tối thiểu 2 ký tự").max(80),
  username: z
    .string()
    .trim()
    .min(3, "Tên đăng nhập tối thiểu 3 ký tự")
    .max(32)
    .regex(/^[a-zA-Z0-9_.-]+$/, "Chỉ dùng chữ, số và ký tự _ . -"),
  email: z.string().trim().email("Email không hợp lệ"),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
    .max(100),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(2, "Nhập email hoặc tên đăng nhập"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Email không hợp lệ"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Mã khôi phục không hợp lệ"),
  newPassword: z.string().min(8, "Mật khẩu mới tối thiểu 8 ký tự").max(100),
});

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
});

export const createOrderSchema = z
  .object({
    items: z.array(checkoutItemSchema).min(1, "Giỏ hàng đang trống"),
    topUpType: z.enum(["LOGIN", "UID"]),
    customerEmail: z.string().trim().email("Email nhận hóa đơn không hợp lệ"),
    customerContact: z
      .string()
      .trim()
      .min(4, "Vui lòng nhập Facebook / Zalo hoặc SĐT để hỗ trợ đơn hàng")
      .max(150),
    gameUid: z.string().trim().max(50).optional().or(z.literal("")),
    gameServer: z.string().trim().min(1, "Vui lòng chọn máy chủ").max(60),
    loginAccountEmail: z.string().trim().max(120).optional().or(z.literal("")),
    authWorkflowMethod: z
      .enum(["OTP_ASSISTED", "OFFICIAL_AUTH", "TEMPORARY_SESSION"])
      .optional(),
    consentAccepted: z.boolean(),
    customerNote: z.string().trim().max(400).optional().or(z.literal("")),
    paymentMethod: z.enum([
      "VNPAY",
      "MOMO",
      "ZALOPAY",
      "BANK_TRANSFER",
      "CARD",
    ]),
    couponCode: z.string().trim().max(40).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.topUpType === "UID") {
      if (!data.gameUid || data.gameUid.trim().length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Vui lòng nhập UID tài khoản game hợp lệ (tối thiểu 4 ký tự)",
          path: ["gameUid"],
        });
      }
    }
    if (data.topUpType === "LOGIN") {
      if (!data.loginAccountEmail || data.loginAccountEmail.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Vui lòng nhập email hoặc tên tài khoản game liên kết",
          path: ["loginAccountEmail"],
        });
      }
      if (!data.consentAccepted) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message:
            "Bạn cần đồng ý quy trình xác thực nạp LOGIN an toàn trước khi đặt đơn",
          path: ["consentAccepted"],
        });
      }
    }
  });

export const couponValidateSchema = z.object({
  code: z.string().trim().min(1, "Vui lòng nhập mã giảm giá").max(40),
  subtotalVnd: z.number().int().min(0),
});

export const adminGameSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug chỉ gồm chữ thường, số và dấu -"),
  name: z.string().trim().min(2).max(100),
  subtitle: z.string().trim().max(120).default(""),
  topUpType: z.enum(["LOGIN", "UID"]),
  categoryId: z.string().min(1),
  iconUrl: z.string().trim().optional().or(z.literal("")),
  bannerUrl: z.string().trim().optional().or(z.literal("")),
  shortDescription: z.string().trim().max(260).optional().or(z.literal("")),
  fullDescription: z.string().trim().max(2000).default(""),
  accentColor: z.string().trim().default("#8B5CF6"),
  isFeatured: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
  servers: z.array(z.string().trim().min(1)).default(["Asia", "America", "Europe", "SEA"]),
});

export const adminProductSchema = z.object({
  gameId: z.string().min(1),
  productCategoryId: z.string().min(1),
  sku: z.string().trim().max(60).optional().or(z.literal("")),
  name: z.string().trim().min(1, "Vui lòng nhập tên gói").max(140),
  description: z.string().trim().max(300).default(""),
  bonusLabel: z.string().trim().max(80).optional().or(z.literal("")),
  imageUrl: z.string().trim().optional().or(z.literal("")),
  priceVnd: z.number().int().min(0, "Giá không hợp lệ (nhập 0 cho gói Liên hệ)").max(100_000_000),
  originalPriceVnd: z.number().int().min(0).max(100_000_000).optional().nullable(),
  discountPercent: z.number().int().min(0).max(95).optional().nullable(),
  isAvailable: z.boolean().default(true),
  badge: z.string().trim().max(40).optional().or(z.literal("")),
  sortOrder: z.number().int().optional(),
});

export const adminOrderStatusSchema = z.object({
  fulfillmentStatus: z.enum([
    "PENDING_PAYMENT",
    "PAID",
    "PROCESSING",
    "COMPLETED",
    "CANCELLED",
    "REFUNDED",
  ]),
  note: z.string().trim().max(300).optional(),
});

export const supportTicketSchema = z.object({
  orderCode: z.string().trim().max(50).optional().or(z.literal("")),
  subject: z.string().trim().min(4, "Tiêu đề tối thiểu 4 ký tự").max(140),
  message: z.string().trim().min(10, "Mô tả vấn đề tối thiểu 10 ký tự").max(1500),
});
