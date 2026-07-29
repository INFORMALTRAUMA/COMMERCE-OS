import { DEMO_BRAND, IMAGE } from "./constants";
import type { HomepageSectionSeed } from "./types";

/**
 * Homepage store-walk architecture:
 * Hero → Categories → Tabbed products → Testimonials → Newsletter
 * (Newsletter is renderer chrome; Trust / Promo bands removed.)
 */
export const homepageSections: HomepageSectionSeed[] = [
  {
    type: "HERO",
    sortOrder: 0,
    enabled: true,
    content: {
      headline: "Quiet pieces for louder living rooms",
      subheadline: DEMO_BRAND.tagline,
      ctaLabel: "Shop new arrivals",
      ctaHref: "/products",
      secondaryCtaLabel: "Explore linen",
      secondaryCtaHref: "/categories/linen-bedding",
      imageUrl: IMAGE.hero,
    },
  },
  {
    type: "CATEGORIES",
    sortOrder: 1,
    enabled: true,
    content: {
      title: "Shop by Category",
      subtitle: "Browse the collections",
      categorySlugs: [
        "tableware",
        "linen-bedding",
        "lighting",
        "scent-candles",
        "furniture-accents",
        "gifting",
        "ceramics",
        "archive-sale",
      ],
      limit: 16,
    },
  },
  {
    type: "FEATURED_PRODUCTS",
    sortOrder: 2,
    enabled: true,
    content: {
      title: "Trending Now",
      subtitle: "What the studio is reaching for this week",
      productSlugs: [
        "coastal-linen-duvet",
        "river-stone-dinner-plate",
        "brass-arc-table-lamp",
        "vetiver-soy-candle",
        "oak-nesting-side-tables",
        "housewarming-edit-box",
        "monsoon-bowl-set",
        "midnight-pillowcase-pair",
      ],
      limit: 8,
    },
  },
  {
    type: "FEATURED_PRODUCTS",
    sortOrder: 3,
    enabled: true,
    content: {
      title: "New Arrivals",
      subtitle: "Fresh from the kiln and the loom",
      productSlugs: [
        "paper-lantern-pendant",
        "sandalwood-room-spray",
        "cane-storage-stool",
        "amber-serve-platter",
        "studio-throw-blanket",
        "everyday-cotton-napkins",
        "premium-cashmere-throw",
        "low-stock-bud-vase",
      ],
      limit: 8,
    },
  },
  {
    type: "FEATURED_PRODUCTS",
    sortOrder: 4,
    enabled: true,
    content: {
      title: "Best Sellers",
      subtitle: "Most loved across homes we’ve shipped to",
      productSlugs: [
        "monsoon-bowl-set",
        "midnight-pillowcase-pair",
        "paper-lantern-pendant",
        "sandalwood-room-spray",
        "cane-storage-stool",
        "amber-serve-platter",
        "studio-throw-blanket",
        "housewarming-edit-box",
      ],
      limit: 8,
    },
  },
  {
    type: "TESTIMONIALS",
    sortOrder: 5,
    enabled: true,
    content: {
      title: "What people think about us",
      items: [
        {
          quote:
            "The Coastal linen softened after one wash and somehow still looks crisp. We’ve already ordered the sage duvet.",
          author: "Ananya M.",
          role: "Mumbai",
          rating: 5,
          date: "12th Jan, 2026",
        },
        {
          quote:
            "Our Indiranagar flat finally feels finished — the brass lamp is the piece guests notice first.",
          author: "Rohan I.",
          role: "Bengaluru",
          rating: 5,
          date: "3rd Feb, 2026",
        },
        {
          quote:
            "Gifted the Housewarming Edit to my sister. The packaging alone felt like a boutique, not a marketplace.",
          author: "Priya N.",
          role: "Kochi",
          rating: 5,
          date: "18th Feb, 2026",
        },
        {
          quote:
            "Quiet pieces, careful packing, and delivery that actually arrived when promised. Rare combination.",
          author: "Kabir S.",
          role: "Delhi",
          rating: 4,
          date: "1st Mar, 2026",
        },
        {
          quote:
            "The vetiver candle has become our evening ritual. Subtle, lasting, never overwhelming.",
          author: "Meera D.",
          role: "Pune",
          rating: 5,
          date: "9th Mar, 2026",
        },
        {
          quote:
            "Ordered the nesting tables on a whim — they settled the living room like they’d always been there.",
          author: "Devika R.",
          role: "Hyderabad",
          rating: 5,
          date: "21st Mar, 2026",
        },
        {
          quote:
            "Returns were painless when a plate arrived chipped. That alone earned another order.",
          author: "Arjun T.",
          role: "Chennai",
          rating: 5,
          date: "2nd Apr, 2026",
        },
      ],
    },
  },
];
