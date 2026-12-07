export type TopUpType = "LOGIN" | "UID";

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "COMPLETED"
  | "CANCELLED"
  | "REFUNDED";

export type PaymentStatus =
  | "PENDING"
  | "VERIFIED"
  | "FAILED"
  | "REFUNDED"
  | "DEMO_SIMULATED";

export type UserRole = "ADMIN" | "CUSTOMER";

export interface UserPublic {
  id: string;
  email: string;
  username: string;
  fullName: string;
  avatarUrl: string;
  phone?: string;
  walletBalance: number;
  role: UserRole;
  createdAt: string;
}

export interface UserRecord extends UserPublic {
  passwordHash: string;
  isActive: boolean;
  resetToken?: string | null;
  resetExpires?: string | null;
}

export interface GameCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  topUpType: TopUpType;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductCategory {
  id: string;
  gameId: string;
  slug: string;
  name: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  gameId: string;
  productCategoryId: string;
  sku: string;
  name: string;
  description: string;
  bonusLabel?: string;
  imageUrl?: string;
  priceVnd: number;
  originalPriceVnd?: number;
  discountPercent?: number;
  isAvailable: boolean;
  stockCount?: number | null;
  badge?: string;
  sortOrder: number;
}

export interface Game {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  topUpType: TopUpType;
  categoryId: string;
  iconUrl: string;
  bannerUrl: string;
  shortDescription: string;
  fullDescription: string;
  accentColor: string;
  gradientFrom: string;
  gradientTo: string;
  rating: number;
  salesCount: number;
  isFeatured: boolean;
  isPopular: boolean;
  isActive: boolean;
  servers: string[];
  features: string[];
  notices: string[];
  createdAt: string;
}

export interface GameWithDetails extends Game {
  productCategories: ProductCategory[];
  products: Product[];
}

export interface CartItemClient {
  productId: string;
  gameId: string;
  gameSlug: string;
  gameName: string;
  topUpType: TopUpType;
  productName: string;
  imageUrl?: string;
  unitPriceVnd: number;
  originalPriceVnd?: number;
  quantity: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  gameId: string;
  gameName: string;
  productName: string;
  unitPriceVnd: number;
  quantity: number;
  subtotalVnd: number;
}

export interface Order {
  id: string;
  orderCode: string;
  userId?: string | null;
  customerEmail: string;
  customerContact: string;
  gameId: string;
  gameName: string;
  topUpType: TopUpType;
  gameUid?: string;
  gameServer?: string;
  loginAccountEmail?: string;
  authWorkflowMethod?: "OTP_ASSISTED" | "OFFICIAL_AUTH" | "TEMPORARY_SESSION";
  consentAccepted: boolean;
  customerNote?: string;
  subtotalVnd: number;
  discountVnd: number;
  couponDiscountVnd: number;
  couponCode?: string;
  totalVnd: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: OrderStatus;
  isDemoOrder: boolean;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  type: "DEPOSIT" | "ORDER_PAYMENT" | "REFUND" | "ADJUSTMENT";
  amountVnd: number;
  balanceAfterVnd: number;
  reference?: string;
  description: string;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: "PERCENT" | "FIXED_VND";
  discountValue: number;
  minOrderVnd: number;
  maxDiscountVnd?: number;
  usageLimit?: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface Promotion {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  couponCode?: string;
  bannerUrl?: string;
  ctaLabel: string;
  ctaHref: string;
  expiresAt: string;
  isActive: boolean;
  sortOrder: number;
}

export interface NotificationItem {
  id: string;
  userId?: string | null;
  title: string;
  message: string;
  type: "INFO" | "ORDER" | "PROMO" | "SYSTEM";
  isRead: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  userId: string;
  userEmail: string;
  orderCode?: string;
  subject: string;
  message: string;
  adminReply?: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  createdAt: string;
  updatedAt: string;
}

export interface SocialLink {
  id: string;
  platform:
    | "FACEBOOK"
    | "FACEBOOK_PAGE"
    | "YOUTUBE"
    | "DISCORD"
    | "TIKTOK"
    | "INSTAGRAM";
  label: string;
  url: string;
  isActive: boolean;
  sortOrder: number;
}

export interface PaymentMethodConfig {
  id: string;
  code: "VNPAY" | "MOMO" | "ZALOPAY" | "BANK_TRANSFER" | "CARD";
  name: string;
  description: string;
  badge?: string;
  feeText: string;
  isEnabled: boolean;
  mode: "DEMO" | "LIVE";
}

export interface BankTransferInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branch: string;
  transferNotePrefix: string;
}

export interface SiteSettings {
  siteName: string;
  heroTitle: string;
  heroTagline: string;
  heroDescription: string;
  heroBannerUrl: string;
  ownerName: string;
  ownerSubtitle: string;
  ownerAvatarUrl: string;
  ownerBadgeUrl: string;
  ownerDescription: string;
  ownerAdditionalService: string;
  ownerSupportMessage: string;
  donationTitle: string;
  donationDescription: string;
  donationButtonLabel: string;
  donationButtonUrl: string;
  donationQrUrl: string;
  donationQrLabel: string;
  footerDescription: string;
  supportHours: string;
  announcementText: string;
  bankInfo: BankTransferInfo;
  paymentMethods: PaymentMethodConfig[];
  socialLinks: SocialLink[];
}

export interface AuditLog {
  id: string;
  actorId?: string | null;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface DatabaseState {
  users: UserRecord[];
  gameCategories: GameCategory[];
  games: Game[];
  productCategories: ProductCategory[];
  products: Product[];
  orders: Order[];
  transactions: TransactionRecord[];
  coupons: Coupon[];
  promotions: Promotion[];
  notifications: NotificationItem[];
  tickets: SupportTicket[];
  settings: SiteSettings;
  auditLogs: AuditLog[];
}
