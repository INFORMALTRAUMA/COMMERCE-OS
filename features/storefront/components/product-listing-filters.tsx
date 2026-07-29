"use client";

import {
  ChevronDown,
  LayoutGrid,
  List,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import type { CategoryListItem } from "@/features/catalog/types";
import type { StorefrontSort } from "@/features/catalog/validation/storefront-product";
import { cn } from "@/lib/utils";

export type CatalogueViewMode = "grid" | "list";

const CatalogueViewContext = React.createContext<CatalogueViewMode>("grid");

export function useCatalogueViewMode(): CatalogueViewMode {
  return React.useContext(CatalogueViewContext);
}

type ProductListingFiltersProps = {
  categories: CategoryListItem[];
  basePath?: string;
  lockedCategorySlug?: string;
  resultCount?: number;
  className?: string;
  idPrefix?: string;
  onClose?: () => void;
  /** Sort lives in the toolbar on desktop — hide the sidebar sort group. */
  hideSort?: boolean;
};

const SORT_OPTIONS = [
  ["newest", "Newest"],
  ["price_asc", "Price: low → high"],
  ["price_desc", "Price: high → low"],
  ["name_asc", "Name A–Z"],
] as const;

/**
 * Accordion filter panel — matches the slim COS/Nike catalogue chrome.
 */
export function ProductListingFilters({
  categories,
  basePath = "/products",
  lockedCategorySlug,
  resultCount,
  className,
  idPrefix = "filter",
  onClose,
  hideSort = false,
}: ProductListingFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const [sort, setSort] = useState<StorefrontSort>(
    (searchParams.get("sort") as StorefrontSort) || "newest",
  );
  const [categorySlug, setCategorySlug] = useState(
    lockedCategorySlug ?? searchParams.get("categorySlug") ?? "all",
  );
  const [minPrice, setMinPrice] = useState(() =>
    minorToMajor(searchParams.get("minPrice")),
  );
  const [maxPrice, setMaxPrice] = useState(() =>
    minorToMajor(searchParams.get("maxPrice")),
  );

  React.useEffect(() => {
    setSort((searchParams.get("sort") as StorefrontSort) || "newest");
    setCategorySlug(
      lockedCategorySlug ?? searchParams.get("categorySlug") ?? "all",
    );
    setMinPrice(minorToMajor(searchParams.get("minPrice")));
    setMaxPrice(minorToMajor(searchParams.get("maxPrice")));
  }, [searchParams, lockedCategorySlug]);

  function applyFilters(event?: React.FormEvent) {
    event?.preventDefault();
    const params = new URLSearchParams();

    const existingQuery = (searchParams.get("query") ?? "").trim();
    if (existingQuery) params.set("query", existingQuery);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (!lockedCategorySlug && categorySlug && categorySlug !== "all") {
      params.set("categorySlug", categorySlug);
    }
    if (minPrice.trim()) {
      const major = Number.parseFloat(minPrice);
      if (!Number.isNaN(major) && major >= 0) {
        params.set("minPrice", String(Math.round(major * 100)));
      }
    }
    if (maxPrice.trim()) {
      const major = Number.parseFloat(maxPrice);
      if (!Number.isNaN(major) && major >= 0) {
        params.set("maxPrice", String(Math.round(major * 100)));
      }
    }

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${basePath}?${qs}` : basePath);
      onClose?.();
    });
  }

  function reset() {
    setSort("newest");
    setCategorySlug(lockedCategorySlug ?? "all");
    setMinPrice("");
    setMaxPrice("");
    const params = new URLSearchParams();
    const existing = searchParams.get("query");
    if (existing) params.set("query", existing);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${basePath}?${qs}` : basePath);
    });
  }

  const ctaLabel =
    resultCount == null
      ? "Show products"
      : `Show ${resultCount.toLocaleString("en-IN")} products`;

  return (
    <form
      onSubmit={applyFilters}
      className={cn("flex flex-col", className)}
    >
      {onClose ? (
        <div className="mb-3 flex items-center justify-between border-b border-rule pb-3">
          <p className="text-[0.6875rem] font-semibold tracking-[0.12em] text-text-primary uppercase">
            Filters
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="size-8 p-0"
            onClick={onClose}
            aria-label="Close filters"
          >
            <span className="text-base leading-none">×</span>
          </Button>
        </div>
      ) : null}

      {!hideSort ? (
        <AccordionSection title="Sort" defaultOpen>
          <div className="flex flex-col">
            {SORT_OPTIONS.map(([value, label]) => (
              <ChoiceRow
                key={value}
                id={`${idPrefix}-sort-${value}`}
                name={`${idPrefix}-sort`}
                checked={sort === value}
                onChange={() => setSort(value)}
                label={label}
              />
            ))}
          </div>
        </AccordionSection>
      ) : null}

      {!lockedCategorySlug ? (
        <AccordionSection title="Categories" defaultOpen>
          <div className="flex max-h-64 flex-col overflow-y-auto">
            <ChoiceRow
              id={`${idPrefix}-cat-all`}
              name={`${idPrefix}-category`}
              checked={categorySlug === "all"}
              onChange={() => setCategorySlug("all")}
              label="All categories"
            />
            {categories.map((category) => (
              <ChoiceRow
                key={category.id}
                id={`${idPrefix}-cat-${category.slug}`}
                name={`${idPrefix}-category`}
                checked={categorySlug === category.slug}
                onChange={() => setCategorySlug(category.slug)}
                label={category.name}
                count={category.productCount}
              />
            ))}
          </div>
        </AccordionSection>
      ) : null}

      <AccordionSection title="Price" defaultOpen>
        <div className="flex flex-col gap-2.5 px-0.5 pb-1">
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <label htmlFor={`${idPrefix}-min`} className="sr-only">
                Min price
              </label>
              <Input
                id={`${idPrefix}-min`}
                inputMode="decimal"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="Min"
                className="h-8 min-h-8 rounded-none border-border/70 text-[0.8125rem]"
              />
            </div>
            <span className="shrink-0 text-[0.75rem] text-text-secondary" aria-hidden>
              –
            </span>
            <div className="relative min-w-0 flex-1">
              <label htmlFor={`${idPrefix}-max`} className="sr-only">
                Max price
              </label>
              <Input
                id={`${idPrefix}-max`}
                inputMode="decimal"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Max"
                className="h-8 min-h-8 rounded-none border-border/70 text-[0.8125rem]"
              />
            </div>
          </div>
        </div>
      </AccordionSection>

      <div className="mt-4 flex flex-col gap-2.5 border-t border-rule pt-4">
        <Button
          type="submit"
          size="sm"
          disabled={pending}
          className="h-10 w-full rounded-none text-[0.75rem] tracking-[0.04em]"
        >
          {pending ? "Updating…" : ctaLabel}
        </Button>
        <button
          type="button"
          disabled={pending}
          onClick={reset}
          className="text-center text-[0.75rem] text-text-secondary underline-offset-4 transition-colors hover:text-text-primary hover:underline disabled:opacity-50"
        >
          Clear all
        </button>
      </div>
    </form>
  );
}

function AccordionSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border-b border-rule">
      <button
        type="button"
        className="flex w-full items-center justify-between py-3 text-left"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="text-[0.6875rem] font-semibold tracking-[0.12em] text-text-primary uppercase">
          {title}
        </span>
        <ChevronDown
          className={cn(
            "size-3.5 text-text-secondary transition-transform duration-(--dur-tap) ease-brand",
            open && "rotate-180",
          )}
          strokeWidth={1.5}
          aria-hidden
        />
      </button>
      {open ? <div className="pb-3">{children}</div> : null}
    </section>
  );
}

function ChoiceRow({
  id,
  name,
  checked,
  onChange,
  label,
  count,
}: {
  id: string;
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  count?: number;
}) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-center gap-2.5 py-1.5 text-[0.8125rem] transition-colors duration-(--dur-tap) ease-brand",
        checked
          ? "font-medium text-text-primary"
          : "text-text-secondary hover:text-text-primary",
      )}
    >
      <input
        id={id}
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-3.5 shrink-0 accent-primary"
      />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count != null ? (
        <span className="shrink-0 text-[0.6875rem] text-text-secondary tabular-nums" data-numeric>
          {count}
        </span>
      ) : null}
    </label>
  );
}

function minorToMajor(value: string | null): string {
  if (!value) return "";
  const minor = Number.parseInt(value, 10);
  if (Number.isNaN(minor)) return "";
  return String(minor / 100);
}

function CatalogueHeaderSort({ basePath }: { basePath: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const sort = (searchParams.get("sort") as StorefrontSort) || "newest";

  function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as StorefrontSort;
    const params = new URLSearchParams(searchParams.toString());
    if (next && next !== "newest") params.set("sort", next);
    else params.delete("sort");
    params.delete("page");
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${basePath}?${qs}` : basePath);
    });
  }

  return (
    <label className="flex shrink-0 items-center gap-1.5 text-[0.75rem] text-text-secondary">
      <span className="hidden sm:inline">Sort by:</span>
      <select
        value={sort}
        disabled={pending}
        onChange={onChange}
        aria-label="Sort products"
        className={cn(
          "h-8 appearance-none border-0 bg-transparent pr-1",
          "text-[0.75rem] font-medium tracking-tight text-text-primary",
          "outline-none focus-visible:underline",
          "disabled:opacity-50",
        )}
      >
        {SORT_OPTIONS.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

type ProductCatalogueSidebarProps = {
  categories: CategoryListItem[];
  basePath?: string;
  lockedCategorySlug?: string;
  children: React.ReactNode;
  title: string;
  description?: string;
  totalItems: number;
  page: number;
  totalPages: number;
  showHero?: boolean;
};

/**
 * Catalogue chrome matching the dense luxury PLP: slim toolbar + accordion filters.
 */
export function ProductCatalogueSidebar({
  categories,
  basePath = "/products",
  lockedCategorySlug,
  children,
  totalItems,
}: ProductCatalogueSidebarProps) {
  const [open, setOpen] = React.useState(true);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<CatalogueViewMode>("grid");

  return (
    <CatalogueViewContext.Provider value={viewMode}>
    <div className="flex w-full flex-1 flex-col">
      {/* Full-bleed slim toolbar */}
      <div className="border-y border-rule">
        <div className="mx-auto flex h-11 w-full max-w-(--content-max) items-center gap-3 px-4 md:px-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              className="hidden items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-text-primary uppercase md:inline-flex"
              aria-expanded={open}
              aria-controls="catalogue-sidebar"
              onClick={() => setOpen((prev) => !prev)}
            >
              {open ? (
                <PanelLeftClose className="size-3.5" strokeWidth={1.5} />
              ) : (
                <PanelLeftOpen className="size-3.5" strokeWidth={1.5} />
              )}
              Filters
              <span className="font-normal tracking-normal text-text-secondary normal-case">
                {open ? "Hide" : "Show"}
              </span>
            </button>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-text-primary uppercase md:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <SlidersHorizontal className="size-3.5" strokeWidth={1.5} />
              Filters
            </button>

            <p
              className="text-[0.75rem] tracking-wide text-text-secondary tabular-nums"
              data-numeric
            >
              {totalItems.toLocaleString("en-IN")}{" "}
              {totalItems === 1 ? "product" : "products"}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <CatalogueHeaderSort basePath={basePath} />

            <div
              className="hidden items-center gap-0.5 border-l border-rule pl-3 sm:flex"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                aria-label="Grid view"
                className={cn(
                  "inline-flex size-8 items-center justify-center transition-colors",
                  viewMode === "grid"
                    ? "text-text-primary"
                    : "text-text-secondary hover:text-text-primary",
                )}
                onClick={() => setViewMode("grid")}
              >
                <LayoutGrid className="size-3.5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "list"}
                aria-label="List view"
                className={cn(
                  "inline-flex size-8 items-center justify-center transition-colors",
                  viewMode === "list"
                    ? "text-text-primary"
                    : "text-text-secondary hover:text-text-primary",
                )}
                onClick={() => setViewMode("list")}
              >
                <List className="size-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-[min(100%,20rem)] border-0 bg-background p-5 shadow-none sm:max-w-sm"
        >
          <SheetTitle className="sr-only">Filters</SheetTitle>
          <ProductListingFilters
            categories={categories}
            basePath={basePath}
            lockedCategorySlug={lockedCategorySlug}
            resultCount={totalItems}
            idPrefix="mobile-filter"
            onClose={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="mx-auto flex w-full max-w-(--content-max) flex-1 items-start px-4 pt-3 pb-5 md:px-5 md:pt-4 md:pb-6">
        <aside
          id="catalogue-sidebar"
          className={cn(
            "hidden shrink-0 overflow-hidden transition-[width,margin,opacity] duration-(--dur-move) ease-brand md:block",
            open ? "mr-4 w-[13.5rem] opacity-100 lg:mr-5" : "mr-0 w-0 opacity-0",
          )}
        >
          <div
            className={cn(
              "sticky top-20 w-[13.5rem]",
              !open && "pointer-events-none",
            )}
          >
            <ProductListingFilters
              categories={categories}
              basePath={basePath}
              lockedCategorySlug={lockedCategorySlug}
              resultCount={totalItems}
              idPrefix="sidebar-filter"
              hideSort
              className="w-full"
            />
          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
    </CatalogueViewContext.Provider>
  );
}
