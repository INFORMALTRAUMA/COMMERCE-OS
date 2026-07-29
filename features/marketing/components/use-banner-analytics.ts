"use client";

import { useEffect, useRef } from "react";

import { emitBannerAnalyticsClient } from "@/features/marketing/analytics/banner-analytics-client";
import type {
  BannerAnalyticsEvent,
  BannerPlacement,
  BannerView,
} from "@/features/marketing/types";

async function postBannerEvent(event: BannerAnalyticsEvent) {
  emitBannerAnalyticsClient(event);
  try {
    await fetch("/api/marketing/banner-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
      keepalive: true,
    });
  } catch {
    // Analytics must never break the storefront.
  }
}

/**
 * Tracks a single impression when the banner mounts (storefront only).
 */
export function useBannerImpression(
  banner: BannerView,
  options?: { enabled?: boolean },
) {
  const enabled = options?.enabled ?? true;
  const sent = useRef(false);

  useEffect(() => {
    if (!enabled || sent.current) return;
    sent.current = true;
    void postBannerEvent({
      type: "impression",
      bannerId: banner.id,
      placement: banner.placement,
    });
  }, [banner.id, banner.placement, enabled]);
}

export function trackBannerClick(
  banner: Pick<BannerView, "id" | "placement" | "ctaHref">,
) {
  void postBannerEvent({
    type: "click",
    bannerId: banner.id,
    placement: banner.placement as BannerPlacement,
    href: banner.ctaHref,
  });
}
