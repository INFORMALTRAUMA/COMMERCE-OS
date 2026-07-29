import { searchConfig } from "@/config/search.config";
import { ensureDeploymentStore } from "@/features/identity/services/store.service";
import { resolveSearchProvider } from "@/features/search/providers/resolve-provider";
import type { SearchResult, SuggestResult } from "@/features/search/types";
import {
  parseSearchQuery,
  parseSuggestQuery,
} from "@/features/search/validation";
import { createLogger } from "@/lib/logging";

const log = createLogger("search.service");

/**
 * Authoritative Product Search service.
 * UI and route handlers call here only — never talk to a provider directly.
 */
export async function searchProducts(input: unknown): Promise<SearchResult> {
  const filters = parseSearchQuery(input);
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? searchConfig.defaultPageSize;
  const store = await ensureDeploymentStore();
  const provider = resolveSearchProvider();

  const { hits, totalItems } = await provider.search(store.id, {
    query: filters.query,
    page,
    pageSize,
    categorySlug: filters.categorySlug,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = (page - 1) * pageSize;
  const pageHits = hits.slice(start, start + pageSize);

  log.info(
    {
      provider: provider.id,
      query: filters.query,
      totalItems,
      page,
      pageSize,
    },
    "Product search completed",
  );

  return {
    provider: provider.id,
    query: filters.query,
    hits: pageHits,
    page,
    pageSize,
    totalItems,
    totalPages,
  };
}

export async function suggestProducts(input: unknown): Promise<SuggestResult> {
  const filters = parseSuggestQuery(input);
  const store = await ensureDeploymentStore();
  const provider = resolveSearchProvider();

  const suggestions = await provider.suggest(
    store.id,
    filters.query,
    filters.limit,
  );

  log.info(
    {
      provider: provider.id,
      query: filters.query,
      count: suggestions.length,
    },
    "Product suggest completed",
  );

  return {
    provider: provider.id,
    query: filters.query,
    suggestions,
  };
}
