import { IMAGE, unsplash } from "./constants";

/**
 * Shared media catalog — CDN URLs only (no binary upload).
 * Seed can attach these to ProductImage / Category.imageUrl / Banner rows.
 */
export const mediaCatalog = [
  {
    key: "hero-living-room",
    url: IMAGE.hero,
    alt: "Sunlit living room with linen sofa",
    entityHint: "STORE" as const,
  },
  {
    key: "ceramics-hero",
    url: IMAGE.ceramics,
    alt: "Handmade ceramic vessels",
    entityHint: "CATEGORY" as const,
  },
  {
    key: "linen-hero",
    url: IMAGE.linen,
    alt: "Stonewashed linen bedding",
    entityHint: "CATEGORY" as const,
  },
  {
    key: "lighting-hero",
    url: IMAGE.lighting,
    alt: "Warm table lamp",
    entityHint: "CATEGORY" as const,
  },
  {
    key: "gift-flatlay",
    url: unsplash("photo-1549465220-1a8b9238cd48", 1000),
    alt: "Gift wrap flat lay",
    entityHint: "PRODUCT" as const,
  },
] as const;
