import type { LucideIcon } from "lucide-react";
import {
  Flame,
  Gift,
  Leaf,
  Percent,
  Sparkles,
  Star,
  Timer,
  Truck,
} from "lucide-react";

const SPOTLIGHT_ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  truck: Truck,
  gift: Gift,
  timer: Timer,
  star: Star,
  percent: Percent,
  leaf: Leaf,
  flame: Flame,
};

export function resolveSpotlightIcon(
  iconKey: string | null | undefined,
): LucideIcon | null {
  if (!iconKey) return null;
  return SPOTLIGHT_ICONS[iconKey] ?? null;
}
