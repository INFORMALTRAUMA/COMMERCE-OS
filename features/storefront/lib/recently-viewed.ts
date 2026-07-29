import type { ProductListItem } from "@/features/catalog/types";
import { pdpConfig } from "@/config/pdp.config";

export type RecentlyViewedItem = Pick<
  ProductListItem,
  | "id"
  | "slug"
  | "name"
  | "priceAmount"
  | "compareAtAmount"
  | "primaryImageUrl"
  | "defaultVariantId"
>;

function readRaw(): RecentlyViewedItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(pdpConfig.recentlyViewed.storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentlyViewedItem =>
        item != null &&
        typeof item === "object" &&
        typeof (item as RecentlyViewedItem).id === "string" &&
        typeof (item as RecentlyViewedItem).slug === "string",
    );
  } catch {
    return [];
  }
}

function writeRaw(items: RecentlyViewedItem[]) {
  try {
    window.localStorage.setItem(
      pdpConfig.recentlyViewed.storageKey,
      JSON.stringify(items.slice(0, pdpConfig.recentlyViewed.maxItems)),
    );
    window.dispatchEvent(new Event("commerce-os:recently-viewed"));
  } catch {
    /* ignore quota */
  }
}

/** Record a product visit for the Recently Viewed rail. */
export function trackRecentlyViewed(item: RecentlyViewedItem) {
  const next = [
    item,
    ...readRaw().filter((existing) => existing.id !== item.id),
  ];
  writeRaw(next);
}

export function listRecentlyViewed(excludeId?: string): RecentlyViewedItem[] {
  return readRaw().filter((item) => item.id !== excludeId);
}

export function subscribeRecentlyViewed(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("commerce-os:recently-viewed", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("commerce-os:recently-viewed", onStoreChange);
  };
}
