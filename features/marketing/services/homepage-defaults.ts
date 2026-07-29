import { appConfig } from "@/config/app.config";
import type {
  CategoriesContent,
  FeaturedProductsContent,
  HeroContent,
  HomepageSectionContent,
  HomepageSectionType,
  HomepageSectionView,
  PromoContent,
  TestimonialsContent,
} from "@/features/marketing/types";

export function defaultContentForType(
  type: HomepageSectionType,
): HomepageSectionContent {
  switch (type) {
    case "HERO":
      return {
        headline: appConfig.name,
        subheadline: appConfig.description,
        ctaLabel: "Shop products",
        ctaHref: "/products",
        secondaryCtaLabel: "Browse categories",
        secondaryCtaHref: "/categories",
        imageUrl: null,
      } satisfies HeroContent;
    case "FEATURED_PRODUCTS":
      return {
        title: "Featured products",
        subtitle: "Hand-picked for your storefront",
        productIds: [],
        limit: 8,
      } satisfies FeaturedProductsContent;
    case "CATEGORIES":
      return {
        title: "Shop by Category",
        subtitle: "Browse the collections",
        categoryIds: [],
        limit: 12,
      } satisfies CategoriesContent;
    case "PROMO":
      return {
        title: "Featured collection",
        body: "A focused edit for the season — photography first, offer second.",
        ctaLabel: "Shop the collection",
        ctaHref: "/products",
        tone: "muted",
        imageUrl: null,
      } satisfies PromoContent;
    case "TESTIMONIALS":
      return {
        title: "What people think about us",
        items: [
          {
            quote: "Great products and fast delivery.",
            author: "Happy customer",
            role: "Verified buyer",
            rating: 5,
          },
        ],
      } satisfies TestimonialsContent;
    default:
      return {
        headline: appConfig.name,
        subheadline: "",
        ctaLabel: "Shop",
        ctaHref: "/products",
        imageUrl: null,
      };
  }
}

export function sectionTypeLabel(type: HomepageSectionType): string {
  switch (type) {
    case "HERO":
      return "Hero banner";
    case "FEATURED_PRODUCTS":
      return "Featured products";
    case "CATEGORIES":
      return "Categories";
    case "PROMO":
      return "Featured collection";
    case "TESTIMONIALS":
      return "Testimonials";
    default:
      return type;
  }
}

export function toSectionView(record: {
  id: string;
  type: HomepageSectionType;
  sortOrder: number;
  enabled: boolean;
  content: unknown;
  updatedAt: Date;
}): HomepageSectionView {
  return {
    id: record.id,
    type: record.type,
    sortOrder: record.sortOrder,
    enabled: record.enabled,
    content: record.content as HomepageSectionContent,
    updatedAt: record.updatedAt.toISOString(),
  };
}
