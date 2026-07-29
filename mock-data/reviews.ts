import type { ReviewSeed } from "./types";

/**
 * Product reviews for UX validation.
 * There is no Prisma Review model yet — use these for:
 * - Homepage TESTIMONIALS (subset)
 * - Future `/reviews` feature seed
 * - Storybook / canvas fixtures
 */
export const reviews: ReviewSeed[] = [
  {
    productSlug: "coastal-linen-duvet",
    authorName: "Ananya Mehta",
    rating: 5,
    title: "Soft on night one",
    body: "Usually linen needs a few washes — this arrived stonewashed and ready. Colour is true to the site photos in daylight.",
    createdAt: "2026-07-22T18:20:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "brass-arc-table-lamp",
    authorName: "Rohan Iyer",
    rating: 5,
    title: "Worth the desk real estate",
    body: "Shade casts a warm pool without glare on my monitor. Packaging was excellent — no dents on the brass.",
    createdAt: "2026-07-24T09:05:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "river-stone-dinner-plate",
    authorName: "Priya Nair",
    rating: 4,
    title: "Beautiful, slightly heavy",
    body: "Love the glaze variation. They’re denser than our previous porcelain — fine for us, flagging for apartment dishwashers.",
    createdAt: "2026-07-21T12:40:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "vetiver-soy-candle",
    authorName: "Sara Khan",
    rating: 5,
    title: "Actually smells like rain",
    body: "Not cloying. Burns evenly after three evenings. Jar will become a cotton-bud holder.",
    createdAt: "2026-07-19T16:00:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "oak-nesting-side-tables",
    authorName: "Arjun Desai",
    rating: 3,
    title: "Solid but darker than expected",
    body: "Finish is lovely; oak reads warmer/orange under our LEDs than the listing photos. Keeping them anyway.",
    createdAt: "2026-07-15T07:30:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "everyday-cotton-napkins",
    authorName: "Neha Kapoor",
    rating: 5,
    title: "Perfect weeknight set",
    body: "Washes well, no weird sizing. Bought a second set for guests.",
    createdAt: "2026-07-22T08:15:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "everyday-cotton-napkins",
    authorName: "Meera Shah",
    rating: 5,
    title: "Very soft after one wash",
    body: "Colour held up and the hem stays neat. Exactly what we wanted for everyday dinners.",
    createdAt: "2026-07-18T10:40:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "everyday-cotton-napkins",
    authorName: "Kabir Malhotra",
    rating: 4,
    title: "Looks beautiful on the table",
    body: "Slightly thinner than expected but drapes well. Would buy again in another colour.",
    createdAt: "2026-07-14T15:05:00.000Z",
    verifiedPurchase: true,
  },
  {
    productSlug: "premium-cashmere-throw",
    authorName: "Guest reviewer",
    rating: 2,
    title: "Gorgeous but pricey for the size",
    body: "Quality is undeniable — just smaller than I imagined from the lifestyle shot. Returning for the studio throw instead.",
    createdAt: "2026-07-10T11:00:00.000Z",
    verifiedPurchase: false,
  },
  {
    productSlug: "out-of-stock-tray",
    authorName: "Waitlist shopper",
    rating: 5,
    title: "Restock please",
    body: "Bought one last year as a gift — need another. Edge case for OOS + strong demand.",
    createdAt: "2026-07-12T14:22:00.000Z",
    verifiedPurchase: true,
  },
];
