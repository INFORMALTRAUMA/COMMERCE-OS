import type { BannerPlacement, BannerView } from "@/features/marketing/types";

export function placementLabel(placement: BannerPlacement): string {
  switch (placement) {
    case "HOMEPAGE_TOP":
      return "Homepage top";
    case "HOMEPAGE_MID":
      return "Homepage mid";
    case "GLOBAL":
      return "Global";
    default:
      return placement;
  }
}

export function toBannerView(banner: {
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
  startsAt: Date | null;
  endsAt: Date | null;
  updatedAt: Date;
}): BannerView {
  return {
    id: banner.id,
    name: banner.name,
    headline: banner.headline,
    subheadline: banner.subheadline,
    desktopImageUrl: banner.desktopImageUrl,
    mobileImageUrl: banner.mobileImageUrl,
    alt: banner.alt,
    ctaLabel: banner.ctaLabel,
    ctaHref: banner.ctaHref,
    placement: banner.placement,
    sortOrder: banner.sortOrder,
    enabled: banner.enabled,
    startsAt: banner.startsAt?.toISOString() ?? null,
    endsAt: banner.endsAt?.toISOString() ?? null,
    updatedAt: banner.updatedAt.toISOString(),
  };
}

/** Whether a banner is live for a given instant (schedule window). */
export function isBannerInSchedule(
  banner: Pick<BannerView, "startsAt" | "endsAt" | "enabled">,
  now = new Date(),
): boolean {
  if (!banner.enabled) return false;
  if (banner.startsAt && new Date(banner.startsAt) > now) return false;
  if (banner.endsAt && new Date(banner.endsAt) < now) return false;
  return true;
}

export function defaultBannerCreateInput() {
  return {
    name: "New banner",
    headline: "Seasonal offer",
    subheadline: "Shop the latest deals",
    desktopImageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=80",
    mobileImageUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80",
    alt: "Promotional banner",
    ctaLabel: "Shop now",
    ctaHref: "/products",
    placement: "HOMEPAGE_TOP" as const,
    enabled: true,
    startsAt: null,
    endsAt: null,
  };
}
