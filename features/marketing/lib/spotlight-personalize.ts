import type {
  SpotlightAudience,
  SpotlightItemView,
  SpotlightVisitorContext,
} from "@/features/marketing/types/spotlight";

function isInSchedule(item: SpotlightItemView, now: Date): boolean {
  if (item.startsAt && new Date(item.startsAt) > now) return false;
  if (item.endsAt && new Date(item.endsAt) < now) return false;
  return true;
}

function matchesAudience(
  audience: SpotlightAudience,
  context: SpotlightVisitorContext,
): boolean {
  const day = context.now.getDay();
  const isWeekend = day === 0 || day === 6;

  switch (audience) {
    case "EVERYONE":
      return true;
    case "FIRST_VISIT":
      return context.isFirstVisit;
    case "RETURNING":
      return !context.isFirstVisit;
    case "HAS_CART":
      return context.hasCartItems;
    case "EMPTY_CART":
      return !context.hasCartItems;
    case "WEEKEND":
      return isWeekend;
    case "WEEKDAY":
      return !isWeekend;
    default:
      return false;
  }
}

/**
 * Pick the active rotation set for this visitor.
 *
 * Prefer audience-specific messages when they match; fall back to EVERYONE.
 * Within a set, sort by priority (desc) then rotation order.
 */
export function selectSpotlightItems(
  items: SpotlightItemView[],
  context: SpotlightVisitorContext,
): SpotlightItemView[] {
  const scheduled = items.filter(
    (item) => item.enabled && isInSchedule(item, context.now),
  );

  const matched = scheduled.filter((item) =>
    matchesAudience(item.audience, context),
  );

  const pool =
    matched.length > 0
      ? matched
      : scheduled.filter((item) => item.audience === "EVERYONE");

  return [...pool].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return a.sortOrder - b.sortOrder;
  });
}

export function formatCountdown(endsAt: string, now: Date): string | null {
  const end = new Date(endsAt).getTime();
  const remaining = end - now.getTime();
  if (remaining <= 0) return null;
  const totalSeconds = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}
