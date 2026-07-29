/**
 * Feature flags — configuration-first toggles for platform capabilities.
 * Flags must not encode business rules; they only gate availability.
 */
export const featureFlags = {
  /** Better Auth authentication — required for Identity feature. */
  auth: true,
  /** Dark mode is optional; light-first per UI Context. */
  darkMode: true,
  /** Meilisearch provider — enable with MEILI_* env when client is implemented. */
  meilisearch: false,
  /** Future: Inngest background jobs. */
  inngest: false,
  /** Optional product analytics. */
  posthog: false,
  /** Error monitoring. */
  sentry: false,
  /** Storefront shopping experience (not implemented in foundation). */
  storefront: false,
  /** Admin dashboard shell. */
  admin: true,
  /** Catalog products module. */
  catalog: true,
  /** Shopping cart (guest + logged-in). */
  cart: true,
  /** Checkout flow (order placement). */
  checkout: true,
  /** Payment capture via replaceable providers (Stripe / Razorpay). */
  payments: true,
  /** Customer account profile, addresses, preferences. */
  customers: true,
  /** Order tracking timeline + courier adapters. */
  orderTracking: true,
  /** Business owner dashboard / store analytics. */
  analytics: true,
  /** Homepage builder (hero, featured products, promos). */
  marketing: true,
  /** Coupons, discount rules, and future campaign modules. */
  marketingEngine: true,
  /** Alias gate for promotions domain (mirrors marketingEngine). */
  promotions: true,
  /** Storefront header / footer / mobile nav CMS. */
  navigation: true,
  /** Theme & branding (logo, palette, typography). */
  branding: true,
  /** Operational store settings (business, tax, shipping, email). */
  storeSettings: true,
  /** Capability-based RBAC (roles, permission matrix, team assignment). */
  rbac: true,
  /** Multi-channel notifications (email, in-app; SMS/WhatsApp providers swappable). */
  notifications: true,
} as const;

export type FeatureFlag = keyof typeof featureFlags;

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return featureFlags[flag];
}
