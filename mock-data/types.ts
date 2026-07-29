/**
 * Shared seed fixture types — plain objects, no Prisma client.
 * Seed scripts resolve `storeId` and generate cuid primary keys at insert time.
 * Stable natural keys (slug, sku, code, seedKey, orderNumber) make re-seeding idempotent.
 */

export type MoneyMinor = number;

export type CategorySeed = {
  slug: string;
  name: string;
  description: string;
  parentSlug?: string | null;
  sortOrder: number;
  isActive: boolean;
  imageUrl: string;
  imageAlt: string;
};

export type VariantSeed = {
  /** Stable SKU — unique within the demo catalog */
  sku: string;
  name: string;
  priceAmount: MoneyMinor;
  compareAtAmount?: MoneyMinor | null;
  isDefault: boolean;
};

export type ProductSeed = {
  slug: string;
  name: string;
  description: string;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  categorySlugs: string[];
  variants: VariantSeed[];
  /** External CDN URLs for ProductImage rows (no binary upload required) */
  images: Array<{ url: string; alt: string; isPrimary?: boolean }>;
  /** Inventory defaults applied to each variant unless overridden in inventory.ts */
  defaultOnHand?: number;
};

export type InventoryItemSeed = {
  productSlug: string;
  variantSku: string;
  onHand: number;
  reserved?: number;
  lowStockThreshold?: number | null;
  trackInventory?: boolean;
};

export type CustomerAddressSeed = {
  label?: string;
  fullName: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string | null;
  isDefaultShipping?: boolean;
  isDefaultBilling?: boolean;
};

export type CustomerSeed = {
  seedKey: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  imageUrl?: string | null;
  role: "CUSTOMER" | "OWNER" | "MANAGER" | "MARKETING" | "INVENTORY" | "CUSTOMER_SUPPORT" | "STAFF";
  addresses: CustomerAddressSeed[];
  preferences?: {
    marketingEmails?: boolean;
    orderEmails?: boolean;
    smsUpdates?: boolean;
    inAppOrders?: boolean;
    inAppMarketing?: boolean;
  };
};

export type OrderLineSeed = {
  productSlug: string;
  variantSku: string;
  quantity: number;
};

export type OrderSeed = {
  orderNumber: string;
  /** seedKey of customer, or null for guest */
  customerSeedKey: string | null;
  email: string;
  phone?: string | null;
  status: "PENDING_PAYMENT" | "PAID" | "FULFILLING" | "SHIPPED" | "COMPLETED" | "CANCELLED";
  paymentStatus: "PENDING" | "AUTHORIZED" | "CAPTURED" | "FAILED" | "REFUNDED" | "NOT_REQUIRED";
  paymentProvider?: string | null;
  shippingMethodId: "standard" | "express" | "pickup";
  shippingMethodLabel: string;
  shippingAmount: MoneyMinor;
  taxAmount: MoneyMinor;
  discountAmount: MoneyMinor;
  couponCode?: string | null;
  currency: string;
  customerNote?: string | null;
  placedAt: string;
  shipping: CustomerAddressSeed;
  billingSameAsShipping: boolean;
  lines: OrderLineSeed[];
  /** Optional shipment for fulfilled orders */
  shipment?: {
    carrier: string;
    trackingNumber: string;
    status: "PENDING" | "IN_TRANSIT" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";
  };
};

export type PromotionSeed = {
  name: string;
  description: string;
  kind: "COUPON" | "AUTOMATIC";
  status: "DRAFT" | "ACTIVE" | "PAUSED" | "ARCHIVED";
  discountType: "PERCENT" | "FIXED";
  /** PERCENT = basis points (1000 = 10%); FIXED = minor units */
  discountValue: number;
  maxDiscountAmount?: MoneyMinor | null;
  minSubtotalAmount?: MoneyMinor | null;
  usageLimit?: number | null;
  perCustomerLimit?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  couponCode?: string | null;
  targetType: "ALL" | "PRODUCT" | "CATEGORY";
  targetSlugs?: string[];
};

export type HomepageSectionSeed = {
  type: "HERO" | "FEATURED_PRODUCTS" | "CATEGORIES" | "PROMO" | "TESTIMONIALS";
  sortOrder: number;
  enabled: boolean;
  /** Slugs resolved to IDs at seed time where needed */
  content: Record<string, unknown>;
};

export type BannerSeed = {
  name: string;
  headline: string;
  subheadline: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  alt: string;
  ctaLabel: string;
  ctaHref: string;
  placement: "HOMEPAGE_TOP" | "HOMEPAGE_MID" | "GLOBAL";
  sortOrder: number;
  enabled: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
};

export type SpotlightAudience =
  | "EVERYONE"
  | "FIRST_VISIT"
  | "RETURNING"
  | "HAS_CART"
  | "EMPTY_CART"
  | "WEEKEND"
  | "WEEKDAY";

export type SpotlightSeed = {
  name: string;
  eyebrow: string | null;
  headline: string;
  description: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  iconKey: string | null;
  backgroundTone: string;
  textTone: string;
  audience: SpotlightAudience;
  priority: number;
  sortOrder: number;
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
  showCountdown: boolean;
};

export type NavItemSeed = {
  label: string;
  href: string;
  sortOrder: number;
  visible: boolean;
  openInNewTab?: boolean;
  iconKey?: string | null;
  children?: NavItemSeed[];
};

export type NotificationSeed = {
  audience: "CUSTOMER" | "ADMIN";
  category: "ORDER" | "MARKETING" | "ADMIN" | "SYSTEM";
  type: string;
  title: string;
  body: string;
  href?: string | null;
  /** seedKey; null = store-wide / admin broadcast */
  recipientSeedKey?: string | null;
  read?: boolean;
  createdAt: string;
};

export type ReviewSeed = {
  /** UX / future model — no Prisma Review table yet; also used in TESTIMONIALS */
  productSlug: string;
  authorName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  createdAt: string;
  verifiedPurchase: boolean;
};

export type AnalyticsSnapshot = {
  generatedAt: string;
  currency: string;
  revenueTodayMinor: MoneyMinor;
  revenue7dMinor: MoneyMinor;
  revenue30dMinor: MoneyMinor;
  ordersToday: number;
  orders7d: number;
  orders30d: number;
  awaitingPayment: number;
  averageOrderValueMinor: MoneyMinor;
  conversionProxies: {
    paymentRate: number;
    fulfillmentRate: number;
    repeatCustomerRate: number;
  };
  topProducts: Array<{ productSlug: string; unitsSold: number; revenueMinor: MoneyMinor }>;
  insights: string[];
};
