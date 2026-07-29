import { searchConfig } from "@/config/search.config";
import type { ProductListItem } from "@/features/catalog/types";
import { scoreDocument } from "@/features/search/lib/scoring";
import type {
  ProductSearchProvider,
  SearchDocument,
  SearchHit,
  SearchQueryInput,
  SearchSuggestion,
} from "@/features/search/types";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("search.postgres");

type CacheEntry = {
  expiresAt: number;
  documents: SearchDocument[];
};

const documentCache = new Map<string, CacheEntry>();

async function loadDocuments(storeId: string): Promise<SearchDocument[]> {
  const cached = documentCache.get(storeId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.documents;
  }

  const prisma = getPrisma();
  const records = await prisma.product.findMany({
    where: { storeId, status: "ACTIVE" },
    include: {
      variants: {
        select: {
          id: true,
          sku: true,
          priceAmount: true,
          compareAtAmount: true,
          isDefault: true,
        },
      },
      images: {
        orderBy: { sortOrder: "asc" },
        select: { url: true, isPrimary: true },
      },
      categories: {
        where: { category: { deletedAt: null, isActive: true } },
        select: { category: { select: { slug: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const documents: SearchDocument[] = records.map((record) => {
    const defaultVariant =
      record.variants.find((variant) => variant.isDefault) ??
      record.variants[0];
    const primaryImage =
      record.images.find((image) => image.isPrimary) ?? record.images[0];

    return {
      id: record.id,
      name: record.name,
      slug: record.slug,
      description: record.description,
      skuTokens: record.variants
        .map((variant) => variant.sku)
        .filter((sku): sku is string => Boolean(sku)),
      priceAmount: defaultVariant?.priceAmount ?? 0,
      compareAtAmount: defaultVariant?.compareAtAmount ?? null,
      defaultVariantId: defaultVariant?.id ?? null,
      primaryImageUrl: primaryImage?.url ?? null,
      updatedAt: record.updatedAt.toISOString(),
      categorySlugs: record.categories.map((row) => row.category.slug),
    };
  });

  documentCache.set(storeId, {
    documents,
    expiresAt: Date.now() + searchConfig.documentCacheTtlMs,
  });

  log.debug(
    { storeId, count: documents.length },
    "Postgres search documents loaded",
  );

  return documents;
}

function toListItem(document: SearchDocument): ProductListItem {
  return {
    id: document.id,
    name: document.name,
    slug: document.slug,
    status: "ACTIVE",
    priceAmount: document.priceAmount,
    compareAtAmount: document.compareAtAmount ?? null,
    defaultVariantId: document.defaultVariantId ?? null,
    primaryImageUrl: document.primaryImageUrl,
    updatedAt: new Date(document.updatedAt),
  };
}

function applyFilters(
  documents: SearchDocument[],
  input: SearchQueryInput,
): SearchDocument[] {
  return documents.filter((document) => {
    if (
      input.categorySlug &&
      !document.categorySlugs.includes(input.categorySlug)
    ) {
      return false;
    }
    if (
      input.minPrice !== undefined &&
      document.priceAmount < input.minPrice
    ) {
      return false;
    }
    if (
      input.maxPrice !== undefined &&
      document.priceAmount > input.maxPrice
    ) {
      return false;
    }
    return true;
  });
}

/**
 * Default ProductSearchProvider — in-process ranking with typo tolerance.
 * Swap via resolveSearchProvider() when Meilisearch is enabled.
 */
export const postgresSearchProvider: ProductSearchProvider = {
  id: "postgres",

  async search(storeId, input) {
    const documents = applyFilters(await loadDocuments(storeId), input);
    const scored: SearchHit[] = [];

    for (const document of documents) {
      const result = scoreDocument(
        document,
        input.query,
        searchConfig.typoMaxDistance,
      );
      if (!result) {
        continue;
      }
      scored.push({
        item: toListItem(document),
        score: result.score,
        matchedOn: result.matchedOn,
      });
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.item.name.localeCompare(b.item.name);
    });

    return { hits: scored, totalItems: scored.length };
  },

  async suggest(storeId, query, limit) {
    const { hits } = await this.search(storeId, {
      query,
      page: 1,
      pageSize: limit,
    });

    const suggestions: SearchSuggestion[] = hits.slice(0, limit).map((hit) => ({
      type: "product" as const,
      label: hit.item.name,
      slug: hit.item.slug,
      productId: hit.item.id,
      imageUrl: hit.item.primaryImageUrl,
      priceAmount: hit.item.priceAmount,
      compareAtAmount: hit.item.compareAtAmount,
    }));

    return suggestions;
  },
};

/** Test helper — clear document cache between tests. */
export function clearPostgresSearchCache(): void {
  documentCache.clear();
}
