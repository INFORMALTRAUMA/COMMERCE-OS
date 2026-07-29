import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";
import { SearchEmptyState } from "@/features/search/components/search-empty-state";
import { SearchResultsGrid } from "@/features/search/components/search-results-grid";
import { MobileSearchPageClient } from "@/features/search/components/mobile-search-page";
import { searchProducts } from "@/features/search/services";
import { AppError } from "@/lib/errors";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
    page?: string;
    categorySlug?: string;
  }>;
};

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = params.q?.trim();
  if (!q) {
    return {
      title: "Search",
      description: `Search products at ${appConfig.name}.`,
    };
  }
  return {
    title: `Search “${q}”`,
    description: `Results for ${q} at ${appConfig.name}.`,
  };
}

/**
 * Product search results — powered by replaceable SearchProvider.
 */
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";

  if (!q) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:py-10">
        <header className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            Search
          </h1>
          <p className="text-body text-text-secondary">
            Find products by name, SKU, or description — typos welcome.
          </p>
        </header>
        <MobileSearchPageClient />
      </main>
    );
  }

  let result;
  try {
    result = await searchProducts({
      q,
      page: params.page,
      categorySlug: params.categorySlug,
    });
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 422) {
      return (
        <main className="mx-auto w-full max-w-6xl px-4 py-8">
          <SearchEmptyState query={q} />
        </main>
      );
    }
    throw error;
  }

  const products = result.hits.map((hit) => hit.item);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 md:py-10">
      <header className="space-y-3">
        <p className="text-caption text-text-secondary">
          <Link href="/" className="hover:text-text-primary">
            Home
          </Link>
          {" / "}
          <Link href="/search" className="hover:text-text-primary">
            Search
          </Link>
        </p>
        <h1 className="text-page-title font-semibold text-text-primary text-balance">
          Results for “{result.query}”
        </h1>
        <p className="text-caption text-text-secondary">
          {result.totalItems} result{result.totalItems === 1 ? "" : "s"}
          {result.provider === "postgres" ? " · typo-tolerant" : null}
        </p>
        <div className="md:hidden">
          <MobileSearchPageClient initialQuery={result.query} />
        </div>
        <div className="hidden md:block">
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/search">New search</Link>
          </Button>
        </div>
      </header>

      {products.length === 0 ? (
        <SearchEmptyState query={result.query} />
      ) : (
        <SearchResultsGrid hits={result.hits} />
      )}

      {result.totalPages > 1 ? (
        <nav
          className="flex flex-wrap items-center gap-2"
          aria-label="Search pagination"
        >
          {Array.from({ length: result.totalPages }, (_, index) => {
            const page = index + 1;
            const href = `/search?q=${encodeURIComponent(result.query)}&page=${page}`;
            const current = page === result.page;
            return (
              <Link
                key={page}
                href={href}
                aria-current={current ? "page" : undefined}
                className={
                  current
                    ? "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-surface-muted text-body font-medium text-text-primary"
                    : "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border text-body text-text-secondary hover:text-text-primary"
                }
              >
                {page}
              </Link>
            );
          })}
        </nav>
      ) : null}
    </main>
  );
}
