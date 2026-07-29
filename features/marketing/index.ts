/**
 * Feature: marketing
 * Homepage builder + banner management — draft/publish, storefront render.
 */
export const featureName = "marketing" as const;

export {
  getHomepageDraft,
  createHomepageSection,
  updateHomepageSection,
  deleteHomepageSection,
  reorderHomepageSections,
  publishHomepage,
  getPublishedHomepage,
  getHomepagePreview,
  sectionTypeLabel,
  getBannerBoardDraft,
  createBanner,
  updateBanner,
  deleteBanner,
  reorderBanners,
  publishBanners,
  getBannerPreview,
  getPublishedBanners,
  placementLabel,
} from "./services";

export type {
  HomepageDraftView,
  HomepageSectionView,
  PublishedHomepageView,
  HomepageSectionType,
  BannerBoardDraftView,
  BannerView,
  PublishedBannersView,
  BannerPlacement,
  BannerAnalyticsEvent,
} from "./types";
