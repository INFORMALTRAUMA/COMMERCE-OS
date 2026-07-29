/** Shared demo brand constants — swap this file for a different industry vertical. */

export const DEMO_VERSION = "2026.07.kiln-cotton" as const;

export const DEMO_BRAND = {
  slugHint: "kiln-cotton",
  name: "Kiln & Cotton",
  tagline: "Handcrafted homeware for everyday rituals",
  legalName: "Kiln & Cotton Retail Private Limited",
  supportEmail: "care@kilnandcotton.in",
  supportPhone: "+91 22 4890 2210",
  orderNotifyEmail: "orders@kilnandcotton.in",
  currency: "INR",
  locale: "en-IN",
  timezone: "Asia/Kolkata",
  gstin: "27AABCK4821P1ZV",
  address: {
    line1: "14, Raghuvanshi Mills Compound",
    line2: "Senapati Bapat Marg, Lower Parel",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400013",
    country: "IN",
  },
} as const;

/** Unsplash helpers — consistent sizing for storefront surfaces */
export function unsplash(id: string, width = 1200): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export const IMAGE = {
  hero: unsplash("photo-1616486338812-3dadae4b4ace", 1600),
  ceramics: unsplash("photo-1578749556568-bc2c40e68b61", 1000),
  linen: unsplash("photo-1522771739844-6a9f6d5f14af", 1000),
  lighting: unsplash("photo-1540932239986-30128078f3c5", 1000),
  tableware: unsplash("photo-1556912173-46c336c7fd55", 1000),
  candles: unsplash("photo-1608571423902-eed4a5ad8108", 1000),
  furniture: unsplash("photo-1555041469-a586c61ea9bc", 1000),
  bannerDesktop: unsplash("photo-1441986300917-64674bd600d8", 1600),
  bannerMobile: unsplash("photo-1441986300917-64674bd600d8", 800),
  midBanner: unsplash("photo-1594026112284-02bb6f3352fe", 1600),
  midBannerMobile: unsplash("photo-1594026112284-02bb6f3352fe", 800),
  globalBanner: unsplash("photo-1615874959474-d609969a20ed", 1600),
} as const;
