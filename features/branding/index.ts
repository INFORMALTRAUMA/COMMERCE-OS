/**
 * Feature: branding
 * Store identity, palette, typography, and chrome tokens.
 */
export const featureName = "branding" as const;

export {
  getBrandTheme,
  updateBrandTheme,
  getResolvedBrandTheme,
  resolveBrandIdentity,
} from "./services";

export { brandThemeToCssVariables } from "./lib/css-vars";

export type { BrandThemeView, ResolvedBrandIdentity } from "./types";
