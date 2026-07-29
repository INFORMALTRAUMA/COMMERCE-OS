/**
 * Intentionally invalid / edge payloads for client validation & error UI.
 * Do NOT insert these into production databases.
 */
export const errorScenarios = {
  invalidCouponCodes: ["", "ab", "TOO_LONG_CODE_THAT_EXCEEDS_LIMITS_XXXX", "bad code!"],
  expiredCouponCode: "SPRING100",
  pausedCouponCode: "ARCHIVE25",
  draftCouponCode: "DIWALI12",
  outOfStockSku: "KC-TRAY-MAR-L",
  lowStockSku: "KC-VASE-BUD-SPK",
  unsupportedCountryAddress: {
    fullName: "Alex River",
    line1: "1 Example Street",
    city: "Berlin",
    state: "BE",
    postalCode: "10115",
    country: "DE",
  },
  invalidIndianPin: {
    fullName: "Test User",
    line1: "12 MG Road",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "4000",
    country: "IN",
  },
  paymentFailures: [
    {
      code: "PAYMENT_INTENT_NOT_FOUND",
      message: "Mock payment intent not found",
    },
    {
      code: "PAYMENT_PROVIDER_MISCONFIGURED",
      message: "Stripe credentials are missing",
    },
    {
      code: "CARD_DECLINED",
      message: "Your card was declined",
    },
  ],
  loadingLabels: {
    checkoutPreview: "Preparing checkout…",
    paymentConfig: "Checking payment provider…",
    analytics: "Loading analytics…",
    productGrid: "Loading products…",
  },
  networkError: {
    message: "Unable to reach the server. Check your connection and try again.",
  },
} as const;
