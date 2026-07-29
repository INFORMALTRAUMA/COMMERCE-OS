export type HomepageSectionType =
  | "HERO"
  | "FEATURED_PRODUCTS"
  | "CATEGORIES"
  | "PROMO"
  | "TESTIMONIALS";

export type HeroContent = {
  headline: string;
  subheadline: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageUrl?: string | null;
};

export type FeaturedProductsContent = {
  title: string;
  subtitle?: string;
  productIds: string[];
  limit: number;
};

export type CategoriesContent = {
  title: string;
  subtitle?: string;
  categoryIds: string[];
  limit: number;
};

export type PromoContent = {
  title: string;
  body: string;
  ctaLabel?: string;
  ctaHref?: string;
  tone: "primary" | "muted" | "accent";
  /** Optional photography for the featured-collection treatment. */
  imageUrl?: string | null;
};

export type TestimonialItem = {
  quote: string;
  author: string;
  role?: string;
  /** Optional 1–5 star rating for review cards. */
  rating?: number;
  /** Optional display date, e.g. "10th Feb, 2023". */
  date?: string;
};

export type TestimonialsContent = {
  title: string;
  items: TestimonialItem[];
};

export type HomepageSectionContent =
  | HeroContent
  | FeaturedProductsContent
  | CategoriesContent
  | PromoContent
  | TestimonialsContent;

export type HomepageSectionView = {
  id: string;
  type: HomepageSectionType;
  sortOrder: number;
  enabled: boolean;
  content: HomepageSectionContent;
  updatedAt: string;
};

export type HomepageDraftView = {
  id: string;
  storeId: string;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
  sections: HomepageSectionView[];
  updatedAt: string;
};

export type PublishedHomepageView = {
  publishedAt: string | null;
  sections: HomepageSectionView[];
  isFallback: boolean;
};

export type BannerPlacement = "HOMEPAGE_TOP" | "HOMEPAGE_MID" | "GLOBAL";

export type BannerView = {
  id: string;
  name: string;
  headline: string | null;
  subheadline: string | null;
  desktopImageUrl: string;
  mobileImageUrl: string | null;
  alt: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  placement: BannerPlacement;
  sortOrder: number;
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
  updatedAt: string;
};

export type BannerBoardDraftView = {
  id: string;
  storeId: string;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
  banners: BannerView[];
  updatedAt: string;
};

export type PublishedBannersView = {
  publishedAt: string | null;
  banners: BannerView[];
};

export type BannerAnalyticsEventType = "impression" | "click";

export type BannerAnalyticsEvent = {
  type: BannerAnalyticsEventType;
  bannerId: string;
  placement: BannerPlacement;
  href?: string | null;
};
