const WISHLIST_KEY = "commerce-os:wishlist";

export function readWishlistIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function writeWishlistIds(ids: string[]) {
  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event("commerce-os:wishlist"));
  } catch {
    /* ignore */
  }
}

export function toggleWishlistId(productId: string): boolean {
  const current = readWishlistIds();
  const exists = current.includes(productId);
  writeWishlistIds(
    exists ? current.filter((id) => id !== productId) : [...current, productId],
  );
  return !exists;
}

export function subscribeWishlist(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("commerce-os:wishlist", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("commerce-os:wishlist", onStoreChange);
  };
}
