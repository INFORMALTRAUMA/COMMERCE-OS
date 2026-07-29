import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import type {
  ProductSearchProvider,
  SearchSuggestion,
} from "@/features/search/types";

const log = createLogger("search.meilisearch");

function notReady(): never {
  log.error("Meilisearch provider selected but not implemented");
  throw new AppError(
    "Meilisearch search is enabled but not configured yet",
    { code: "SEARCH_PROVIDER_UNAVAILABLE", statusCode: 503 },
  );
}

/**
 * Meilisearch ProductSearchProvider stub.
 * Implement client calls here when MEILI_* env + featureFlags.meilisearch are set.
 * Keep the method signatures identical so resolveSearchProvider can swap providers.
 */
export const meilisearchSearchProvider: ProductSearchProvider = {
  id: "meilisearch",

  async search() {
    notReady();
  },

  async suggest(): Promise<SearchSuggestion[]> {
    notReady();
  },
};

/**
 * Returns true when Meilisearch env looks ready to wire.
 * Used by resolveSearchProvider — does not instantiate a client yet.
 */
export function isMeilisearchConfigured(env: {
  MEILI_HOST?: string;
  MEILI_API_KEY?: string;
}): boolean {
  return Boolean(env.MEILI_HOST && env.MEILI_API_KEY);
}
