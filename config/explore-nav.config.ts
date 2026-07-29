/**
 * Explore navigation — intent-first, not category-first.
 *
 * The bar exposes a short list of shopper intents. Every product category
 * lives inside the Shop mega menu (and related panels), so the chrome stays
 * compact across desktop widths.
 */
export const exploreNavConfig = {
  openDelayMs: 90,
  closeDelayMs: 180,
  /**
   * Top-level bar items. Keep to 4–6. Labels are intent language, not
   * department names — departments open inside the Shop panel.
   */
  intents: [
    {
      id: "shop",
      label: "Shop",
      href: "/categories",
      /** Path prefixes that mark this intent active. */
      activePaths: ["/categories", "/products"] as const,
    },
    {
      id: "new",
      label: "New",
      href: "/products?sort=newest",
      activePaths: [] as const,
      activeSearch: "sort=newest",
    },
    {
      id: "featured",
      label: "Featured",
      href: "/categories/gifting",
      activePaths: ["/categories/gifting"] as const,
    },
    {
      id: "sale",
      label: "Sale",
      href: "/categories/archive-sale",
      activePaths: ["/categories/archive-sale"] as const,
    },
    {
      id: "collections",
      label: "Collections",
      href: "/categories",
      activePaths: [] as const,
    },
  ],
  discovery: [
    {
      id: "new",
      label: "New arrivals",
      description: "Just landed",
      href: "/products?sort=newest",
    },
    {
      id: "best",
      label: "Best sellers",
      description: "Most loved",
      href: "/products?sort=name_asc",
    },
    {
      id: "sale",
      label: "Archive sale",
      description: "End of line",
      href: "/categories/archive-sale",
    },
  ],
  rooms: [
    {
      id: "dining",
      label: "Dining",
      href: "/categories/tableware",
    },
    {
      id: "bedroom",
      label: "Bedroom",
      href: "/categories/linen-bedding",
    },
    {
      id: "living",
      label: "Living",
      href: "/categories/furniture-accents",
    },
    {
      id: "ritual",
      label: "Evening ritual",
      href: "/categories/scent-candles",
    },
  ],
  collections: [
    {
      id: "gifting",
      label: "Gifting edit",
      description: "Sets for housewarmings and slow Sundays",
      href: "/categories/gifting",
      imageSlug: "gifting",
    },
    {
      id: "table",
      label: "The set table",
      description: "Stoneware and serving for everyday hosts",
      href: "/categories/tableware",
      imageSlug: "tableware",
    },
    {
      id: "linen",
      label: "Quiet bedding",
      description: "Stonewashed linen in seasonal colourways",
      href: "/categories/linen-bedding",
      imageSlug: "linen-bedding",
    },
    {
      id: "archive",
      label: "Archive sale",
      description: "End of line — limited stock",
      href: "/categories/archive-sale",
      imageSlug: "archive-sale",
    },
  ],
  featuredHighlights: [
    {
      id: "staff",
      label: "Staff picks",
      description: "What we reach for at home",
      href: "/categories/gifting",
    },
    {
      id: "bestsellers",
      label: "Best sellers",
      description: "Most loved this season",
      href: "/products?sort=name_asc",
    },
    {
      id: "lighting",
      label: "Warm light",
      description: "Lamps and pendants for quiet evenings",
      href: "/categories/lighting",
    },
  ],
  salePromo: {
    id: "archive",
    label: "Archive sale",
    description: "End-of-line pieces — limited stock, no restocks.",
    href: "/categories/archive-sale",
    cta: "Shop the sale",
  },
  defaultPromo: {
    id: "all",
    label: "Everything in the shop",
    description: "Browse the full catalogue",
    href: "/products",
    cta: "Shop all",
  },
} as const;

export type ExploreNavConfig = typeof exploreNavConfig;
export type ExploreIntentId =
  (typeof exploreNavConfig.intents)[number]["id"];
