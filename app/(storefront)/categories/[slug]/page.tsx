import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { appConfig } from "@/config/app.config";
import {
  getPublicCategoryBySlug,
  listPublicCategories,
  listPublicProducts,
} from "@/features/catalog/services";
import type {
  Category,
  CategoryListItem,
  ProductListItem,
} from "@/features/catalog/types";
import {
  ProductErrorState,
  ProductGridSkeleton,
  ProductListing,
} from "@/features/storefront/components";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    query?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
  }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const category = await getPublicCategoryBySlug(slug);
    return {
      title: category.name,
      description:
        category.description ?? `Shop ${category.name} at ${appConfig.name}.`,
      openGraph: {
        title: `${category.name} · ${appConfig.name}`,
        description:
          category.description ?? `Browse ${category.name} products.`,
      },
    };
  } catch {
    return { title: "Category" };
  }
}

function toQueryString(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  return search.toString();
}

async function loadCategoryListing(
  slug: string,
  params: {
    query?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
  },
): Promise<
  | {
      ok: true;
      category: Category;
      products: ProductListItem[];
      categories: CategoryListItem[];
      page: number;
      totalPages: number;
      totalItems: number;
    }
  | { ok: false; notFound: true }
  | { ok: false; notFound: false; message: string }
> {
  try {
    const category = await getPublicCategoryBySlug(slug);
    const [result, categories] = await Promise.all([
      listPublicProducts({
        categorySlug: slug,
        query: params.query,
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
      category,
      products: result.items,
      categories,
      page: result.page,
      totalPages: result.totalPages,
      totalItems: result.totalItems,
    };
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      return { ok: false, notFound: true };
    }
    return { ok: false, notFound: false, message: toErrorMessage(error) };
  }
}

async function CategoryListing({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: CategoryPageProps["searchParams"];
}) {
  const params = await searchParams;
  const loaded = await loadCategoryListing(slug, params);

  if (!loaded.ok && loaded.notFound) {
    notFound();
  }

  if (!loaded.ok) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-8">
        <ProductErrorState
          message={loaded.message}
          resetHref="/categories"
        />
      </div>
    );
  }

  const queryString = toQueryString({
    query: params.query,
    sort: params.sort,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    page: params.page,
  });

  return (
    <ProductListing
      title={loaded.category.name}
      description={
        loaded.category.description ?? `Products in ${loaded.category.name}.`
      }
      products={loaded.products}
      categories={loaded.categories}
      page={loaded.page}
      totalPages={loaded.totalPages}
      totalItems={loaded.totalItems}
      queryString={queryString}
      basePath={`/categories/${slug}`}
      lockedCategorySlug={slug}
      showHero
    />
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-col">
          <div className="border-b border-rule">
            <div className="mx-auto flex min-h-[11.25rem] w-full max-w-(--content-max) flex-col justify-end gap-3 px-6 pt-10 pb-8 md:min-h-[13rem] xl:px-8">
              <div className="h-3 w-20 animate-pulse rounded bg-surface-muted" />
              <div className="h-9 w-56 animate-pulse rounded-md bg-surface-muted" />
              <div className="h-4 w-full max-w-md animate-pulse rounded bg-surface-muted" />
            </div>
          </div>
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
      <CategoryListing slug={slug} searchParams={searchParams} />
    </Suspense>
  );
}
