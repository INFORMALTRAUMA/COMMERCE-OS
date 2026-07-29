/**
 * Feature: search
 * Owns product search / suggest behind a replaceable ProductSearchProvider.
 * Default: Postgres + in-process typo scoring. Future: Meilisearch.
 */
export const featureName = "search" as const;

export { searchProducts, suggestProducts } from "./services";
export { resolveSearchProvider } from "./providers/resolve-provider";
export { postgresSearchProvider } from "./providers/postgres.provider";
export { meilisearchSearchProvider } from "./providers/meilisearch.provider";

export type {
  ProductSearchProvider,
  SearchProviderId,
  SearchDocument,
  SearchQueryInput,
  SearchHit,
  SearchResult,
  SearchSuggestion,
  SuggestResult,
} from "./types";

export {
  readSearchHistory,
  pushSearchHistory,
  clearSearchHistory,
  removeSearchHistoryItem,
} from "./lib/search-history";

export {
  StorefrontSearch,
  SearchPanel,
  SearchEmptyState,
  SearchResultsGrid,
  MobileSearchPageClient,
} from "./components";
