import type { ButtonStylePreset, FontFamilyPreset } from "@/config/branding.defaults";

export type BrandThemeView = {
  id: string;
  storeId: string;
  displayName: string | null;
  tagline: string | null;
  primary: string;
  primaryHover: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  primaryForeground: string;
  fontFamily: FontFamilyPreset;
  radiusRem: number;
  buttonRadiusRem: number;
  buttonStyle: ButtonStylePreset;
  logoUrl: string | null;
  faviconUrl: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  storeName: string;
  updatedAt: string;
};

export type ResolvedBrandIdentity = {
  displayName: string;
  tagline: string | null;
  logoUrl: string | null;
  faviconUrl: string | null;
  metaTitle: string;
  metaDescription: string;
};
