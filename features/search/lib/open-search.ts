/** Dispatched to open the storefront Spotlight search overlay. */
export const OPEN_SEARCH_EVENT = "commerce-os:open-search";

export function openStorefrontSearch() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
}
