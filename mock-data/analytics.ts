import type { AnalyticsSnapshot } from "./types";

/**
 * Pre-aggregated dashboard snapshot for UI development without live queries.
 * Keep roughly aligned with `orders.ts` narrative (July 2026 demo window).
 */
export const analyticsSnapshot: AnalyticsSnapshot = {
  generatedAt: "2026-07-25T18:00:00.000Z",
  currency: "INR",
  revenueTodayMinor: 649_900 + 349_900,
  revenue7dMinor: 2_845_600,
  revenue30dMinor: 9_120_400,
  ordersToday: 2,
  orders7d: 8,
  orders30d: 34,
  awaitingPayment: 1,
  averageOrderValueMinor: 355_700,
  conversionProxies: {
    paymentRate: 0.86,
    fulfillmentRate: 0.72,
    repeatCustomerRate: 0.18,
  },
  topProducts: [
    {
      productSlug: "coastal-linen-duvet",
      unitsSold: 14,
      revenueMinor: 1_259_860,
    },
    {
      productSlug: "river-stone-dinner-plate",
      unitsSold: 42,
      revenueMinor: 545_580,
    },
    {
      productSlug: "vetiver-soy-candle",
      unitsSold: 61,
      revenueMinor: 548_390,
    },
    {
      productSlug: "brass-arc-table-lamp",
      unitsSold: 9,
      revenueMinor: 584_910,
    },
    {
      productSlug: "everyday-cotton-napkins",
      unitsSold: 88,
      revenueMinor: 527_120,
    },
  ],
  insights: [
    "Linen drives 28% of 7-day revenue — sage Queen is the scarcest variant.",
    "One guest order is stuck in PENDING_PAYMENT (ORD-20260725-1128).",
    "Speckled Bud Vase is below low-stock threshold; marble tray remains OOS.",
    "WELCOME10 redeemed once in the sample window; average discount ₹350.",
  ],
};
