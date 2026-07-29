import {
  Feather,
  Leaf,
  Package,
  RotateCcw,
  Sparkles,
  Sun,
  Truck,
  Waves,
  type LucideIcon,
} from "lucide-react";

/**
 * PDP editorial copy and FAQs — configuration before customisation.
 * No Prisma models for reviews/FAQ yet; fixtures + this config power the story.
 */
export const pdpConfig = {
  /** Sticky purchase panel CTA labels */
  cta: {
    addToBag: "Add to bag",
    buyNow: "Buy now",
    wishlistSave: "Save",
    wishlistSaved: "Saved",
  },
  /** Default story headlines when product has no curated override */
  story: {
    eyebrow: "Why you'll love it",
    fallbackHeadline: "Designed for everyday rituals.",
    fallbackBody:
      "Materials chosen for feel and longevity — made to live with, not just look at.",
    highlights: [
      { id: "flax", label: "European flax", icon: Leaf },
      { id: "stonewash", label: "Stonewashed", icon: Waves },
      { id: "soft", label: "Softens over time", icon: Feather },
      { id: "breathable", label: "Breathable weave", icon: Sun },
    ] as const satisfies ReadonlyArray<{
      id: string;
      label: string;
      icon: LucideIcon;
    }>,
  },
  infoAccordions: [
    {
      id: "materials",
      title: "Materials",
      body: "Chosen for hand-feel and longevity. Exact composition appears in Specifications when listed for this piece.",
    },
    {
      id: "care",
      title: "Care instructions",
      body: "Gentle wash or wipe as appropriate for the material. Avoid harsh cleaners and prolonged direct sun when possible.",
    },
    {
      id: "shipping",
      title: "Shipping & returns",
      body: "Most metro orders arrive in 2–5 days. Return unused items in original packaging within 14 days for a refund or exchange.",
    },
  ] as const,
  features: [
    {
      id: "materials",
      label: "Thoughtful materials",
      description: "Selected for hand-feel and lasting use",
      icon: Leaf,
    },
    {
      id: "delivery",
      label: "Reliable delivery",
      description: "Tracked shipping across India",
      icon: Truck,
    },
    {
      id: "returns",
      label: "Easy returns",
      description: "14 days · unused, original packaging",
      icon: RotateCcw,
    },
    {
      id: "finish",
      label: "Premium finish",
      description: "Details finished for daily rituals",
      icon: Sparkles,
    },
    {
      id: "packaging",
      label: "Gift-ready packing",
      description: "Arrives ready to give or keep",
      icon: Package,
    },
  ] as const satisfies ReadonlyArray<{
    id: string;
    label: string;
    description: string;
    icon: LucideIcon;
  }>,
  faq: [
    {
      question: "How long does delivery take?",
      answer:
        "Most metro orders arrive in 2–5 days. Exact estimates appear at checkout once you enter your postcode.",
    },
    {
      question: "What is your returns policy?",
      answer:
        "Return unused items in original packaging within 14 days for a refund or exchange. Sale items follow the same window unless marked final sale.",
    },
    {
      question: "How should I care for this product?",
      answer:
        "Follow the care notes in Specifications when present. As a rule: gentle wash or wipe, avoid harsh cleaners, and store away from direct sun when possible.",
    },
    {
      question: "Is packaging gift-ready?",
      answer:
        "Yes — orders ship in protective, presentable packaging suitable for gifting. Add a note at checkout if available for your store.",
    },
  ] as const,
  recentlyViewed: {
    storageKey: "commerce-os:recently-viewed",
    maxItems: 12,
  },
} as const;

export type PdpConfig = typeof pdpConfig;
