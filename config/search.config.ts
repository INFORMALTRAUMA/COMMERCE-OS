/**
 * Search configuration — provider-agnostic limits.
 * Meilisearch swaps in via feature flag + env; behaviour stays behind SearchProvider.
 */
export const searchConfig = {
  /** Default page size for full search results. */
  defaultPageSize: 24,
  maxPageSize: 48,
  suggestLimit: 8,
  historyLimit: 8,
  debounceMs: 280,
  minQueryLength: 1,
  maxQueryLength: 120,
  /** Max Levenshtein distance for typo tolerance (Postgres provider). */
  typoMaxDistance: 2,
  /** In-memory document cache TTL for Postgres provider. */
  documentCacheTtlMs: 30_000,
  historyStorageKey: "commerce-os-search-history-v1",
  /**
   * Shop-by-need intents — shown in the Spotlight empty state.
   * Needs, not departments: occasions and jobs-to-be-done.
   */
  shopByNeed: [
    {
      label: "Host a dinner",
      href: "/search?q=tableware",
      hint: "Plates, bowls, serving",
    },
    {
      label: "Refresh the bedroom",
      href: "/categories/linen-bedding",
      hint: "Linen & bedding",
    },
    {
      label: "Gift under ₹3,000",
      href: "/categories/gifting",
      hint: "Curated sets",
    },
    {
      label: "Warm evening light",
      href: "/categories/lighting",
      hint: "Lamps & pendants",
    },
    {
      label: "Scent the room",
      href: "/categories/scent-candles",
      hint: "Candles & sprays",
    },
    {
      label: "Small-space furniture",
      href: "/categories/furniture-accents",
      hint: "Tables & stools",
    },
  ],
} as const;

export type SearchConfig = typeof searchConfig;
