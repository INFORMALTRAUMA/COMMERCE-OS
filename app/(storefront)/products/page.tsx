import type { Metadata } from "next";
import { Suspense } from "react";

import { appConfig } from "@/config/app.config";
import {
  listPublicCategories,
  listPublicProducts,
} from "@/features/catalog/services";
import type { CategoryListItem, ProductListItem } from "@/features/catalog/types";
import {
  ProductErrorState,
  ProductGridSkeleton,
  ProductListing,
} from "@/features/storefront/components";
import { toErrorMessage } from "@/lib/helpers";

type ProductsPageProps = {
  searchParams: Promise<{
    query?: string;
    categorySlug?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Products",
  description: `Shop all products at ${appConfig.name}.`,
  openGraph: {
    title: `Products · ${appConfig.name}`,
    description: `Browse the full catalogue from ${appConfig.name}.`,
  },
};

function toQueryString(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  return search.toString();
}

async function loadListing(params: {
  query?: string;
  categorySlug?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: string;
}): Promise<
  | {
      ok: true;
      products: ProductListItem[];
      categories: CategoryListItem[];
      page: number;
      totalPages: number;
      totalItems: number;
    }
  | { ok: false; message: string }
> {
  try {
    const [result, categories] = await Promise.all([
      listPublicProducts({
        query: params.query,
        categorySlug: params.categorySlug,
        sort: params.sort,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        page: params.page,
        pageSize: 12,
      }),
      listPublicCategories(),
    ]);

    return {
      ok: true,
      products: result.items,
      categories,
      page: result.page,
      totalPages: result.totalPages,
      totalItems: result.totalItems,
    };
  } catch (error) {
    return { ok: false, message: toErrorMessage(error) };
  }
}

async function ProductsListing({
  searchParams,
}: {
  searchParams: ProductsPageProps["searchParams"];
}) {
  const params = await searchParams;
  const loaded = await loadListing(params);

  if (!loaded.ok) {
    return (
      <div className="mx-auto w-full max-w-(--content-max) px-6 py-4 xl:px-8">
        <ProductErrorState message={loaded.message} />
      </div>
    );
  }

  const queryString = toQueryString({
    query: params.query,
    categorySlug: params.categorySlug,
    sort: params.sort,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    page: params.page,
  });

  return (
    <ProductListing
      title="All products"
      products={loaded.products}
      categories={loaded.categories}
      page={loaded.page}
      totalPages={loaded.totalPages}
      totalItems={loaded.totalItems}
      queryString={queryString}
      showHero={false}
    />
  );
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-col">
          <div className="border-y border-rule">
            <div className="mx-auto flex h-11 w-full max-w-(--content-max) items-center px-6 xl:px-8">
              <div className="h-3 w-40 animate-pulse rounded bg-surface-muted" />
            </div>
          </div>
          <div className="mx-auto w-full max-w-(--content-max) px-6 pt-5 xl:px-8 md:pt-6">
            <ProductGridSkeleton count={12} />
          </div>
        </div>
      }
    >
      <ProductsListing searchParams={searchParams} />
    </Suspense>
  );
}
