import type { BannerAnalyticsEvent } from "@/features/marketing/types";

/**
 * Optional window hook for client-side providers (PostHog, GA, etc.).
 * Assign `window.__commerceBannerAnalytics = (event) => { ... }` to sink events.
 */
export function emitBannerAnalyticsClient(event: BannerAnalyticsEvent): void {
  if (typeof window === "undefined") return;
  const hooks = (
    window as Window & {
      __commerceBannerAnalytics?: (event: BannerAnalyticsEvent) => void;
    }
  ).__commerceBannerAnalytics;
  hooks?.(event);
}
