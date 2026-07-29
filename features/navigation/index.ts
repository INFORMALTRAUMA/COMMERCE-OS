/**
 * Feature: navigation
 * Storefront header, footer, and mobile navigation CMS.
 */
export const featureName = "navigation" as const;

export {
  getNavigationDraft,
  getAllNavigationDrafts,
  getPublishedNavigation,
  getPublishedStorefrontNavigation,
  getNavigationPreview,
  placementLabel,
} from "./services";

export type {
  NavigationItemView,
  NavigationMenuDraftView,
  NavigationPlacement,
  PublishedNavigationView,
} from "./types";
