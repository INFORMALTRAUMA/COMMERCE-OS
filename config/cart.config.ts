/**
 * Cart configuration — limits and cookie identity for guest carts.
 */
export const cartConfig = {
  guestCookieName: "commerce-os-guest-cart",
  guestCookieMaxAgeSec: 60 * 60 * 24 * 30,
  maxQuantityPerLine: 99,
  maxLines: 50,
  /** Legacy client-only cart key — migrated into server cart once. */
  legacyStorageKey: "commerce-os-cart-v1",
} as const;

export type CartConfig = typeof cartConfig;
