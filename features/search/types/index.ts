import type { ProductListItem } from "@/features/catalog/types";

export type SearchProviderId = "postgres" | "meilisearch";

/** Indexed fields shared by every provider — keep Meilisearch schema aligned. */
export type SearchDocument = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  skuTokens: string[];
  priceAmount: number;
  compareAtAmount: number | null;
  defaultVariantId: string | null;
  primaryImageUrl: string | null;
  updatedAt: string;
  categorySlugs: string[];
};

export type SearchQueryInput = {
  query: string;
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
};

export type SearchHit = {
  item: ProductListItem;
  score: number;
  matchedOn: "name" | "sku" | "slug" | "description" | "fuzzy";
};

export type SearchResult = {
  provider: SearchProviderId;
  query: string;
  hits: SearchHit[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type SearchSuggestion = {
  type: "product" | "query";
  label: string;
  /** Product slug when type === product */
  slug?: string;
  /** Product id when type === product */
  productId?: string;
  imageUrl?: string | null;
  priceAmount?: number;
  compareAtAmount?: number | null;
};

export type SuggestResult = {
  provider: SearchProviderId;
  query: string;
  suggestions: SearchSuggestion[];
};

/**
 * Replaceable product search contract.
 * Postgres implements today; Meilisearch implements the same surface later.
 */
export interface ProductSearchProvider {
  readonly id: SearchProviderId;
  search(storeId: string, input: SearchQueryInput): Promise<{
    hits: SearchHit[];
    totalItems: number;
  }>;
  suggest(
    storeId: string,
    query: string,
    limit: number,
  ): Promise<SearchSuggestion[]>;
}
