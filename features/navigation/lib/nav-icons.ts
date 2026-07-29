import type { LucideIcon } from "lucide-react";
import {
  Heart,
  Home,
  Info,
  Package,
  Search,
  ShoppingCart,
  Store,
  Tags,
  Truck,
  UserRound,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  home: Home,
  store: Store,
  "shopping-cart": ShoppingCart,
  tags: Tags,
  truck: Truck,
  "user-round": UserRound,
  package: Package,
  search: Search,
  heart: Heart,
  info: Info,
};

export function resolveNavIcon(iconKey: string | null | undefined): LucideIcon {
  if (!iconKey) return Store;
  return ICON_MAP[iconKey] ?? Store;
}
