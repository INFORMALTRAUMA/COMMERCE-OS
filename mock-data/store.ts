import { DEMO_BRAND } from "./constants";

/**
 * Store identity overrides for demos.
 * Runtime store still comes from `ensureDeploymentStore()` (STORE_SLUG / STORE_NAME).
 * Seed may update the store name to match the vertical when DEMO_OVERWRITE_STORE_NAME=true.
 */
export const storeProfile = {
  suggestedSlug: DEMO_BRAND.slugHint,
  suggestedName: DEMO_BRAND.name,
  tagline: DEMO_BRAND.tagline,
  legalName: DEMO_BRAND.legalName,
} as const;
