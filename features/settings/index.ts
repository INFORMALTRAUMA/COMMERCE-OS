/**
 * Feature: settings
 * Store operations settings + shared settings permissions.
 */
export const featureName = "settings" as const;

export {
  getStoreSettings,
  updateStoreSettings,
  resolveCommerceSettings,
  resolveStoreCurrency,
  assertSettingsPermission,
} from "./services";

export type {
  StoreSettingsView,
  ResolvedCommerceSettings,
  BusinessHours,
  SocialLinks,
} from "./types";
