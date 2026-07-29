import type { BannerAnalyticsEvent } from "@/features/marketing/types";
import { parseBannerAnalyticsEvent } from "@/features/marketing/validation";
import { createLogger } from "@/lib/logging";

const log = createLogger("marketing.banner-analytics");

/**
 * Server-side analytics hook for banner impressions/clicks.
 * Logs structured events today; swap sink for PostHog/GA later without UI changes.
 */
export function recordBannerAnalyticsEvent(
  input: unknown,
): BannerAnalyticsEvent {
  const event = parseBannerAnalyticsEvent(input);
  log.info(
    {
      event: "banner_analytics",
      type: event.type,
      bannerId: event.bannerId,
      placement: event.placement,
      href: event.href ?? undefined,
    },
    `Banner ${event.type}`,
  );
  return event;
}
