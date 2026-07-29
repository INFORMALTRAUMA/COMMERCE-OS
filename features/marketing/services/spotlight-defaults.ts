import type { SpotlightItem } from "@/generated/prisma/client";

import type {
  SpotlightAudience,
  SpotlightItemView,
} from "@/features/marketing/types/spotlight";

export function toSpotlightItemView(item: SpotlightItem): SpotlightItemView {
  return {
    id: item.id,
    name: item.name,
    eyebrow: item.eyebrow,
    headline: item.headline,
    description: item.description,
    ctaLabel: item.ctaLabel,
    ctaHref: item.ctaHref,
    iconKey: item.iconKey,
    backgroundTone: item.backgroundTone,
    textTone: item.textTone,
    audience: item.audience as SpotlightAudience,
    priority: item.priority,
    sortOrder: item.sortOrder,
    enabled: item.enabled,
    startsAt: item.startsAt?.toISOString() ?? null,
    endsAt: item.endsAt?.toISOString() ?? null,
    showCountdown: item.showCountdown,
    updatedAt: item.updatedAt.toISOString(),
  };
}

export function isSpotlightInSchedule(
  item: Pick<SpotlightItemView, "startsAt" | "endsAt">,
  now = new Date(),
): boolean {
  if (item.startsAt && new Date(item.startsAt) > now) return false;
  if (item.endsAt && new Date(item.endsAt) < now) return false;
  return true;
}
