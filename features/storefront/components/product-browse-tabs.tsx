"use client";

import Link from "next/link";
import * as React from "react";

import type { ProductListItem } from "@/features/catalog/types";
import { ProductDiscoveryCard } from "@/features/storefront/components/product-discovery-card";
import { revealItemStyle } from "@/features/storefront/components/reveal";
import { useInViewOnce } from "@/features/storefront/hooks/use-in-view-once";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

export type ProductBrowseTab = {
  id: string;
  label: string;
  title: string;
  subtitle?: string;
  products: ProductListItem[];
  viewAllHref?: string;
};

export type ProductBrowseTabsProps = {
  tabs: ProductBrowseTab[];
  className?: string;
};

function tabLabel(title: string): string {
  return title
    .replace(/\s+now$/i, "")
    .replace(/^the\s+/i, "")
    .trim();
}

/**
 * Tabbed product section — compact vertical grid only.
 *
 * Mobile: single-line scrolling tabs + title/view-all row for denser discovery.
 * Desktop: centred pill tablist + stacked header (unchanged).
 * Band + first product tiles reveal on scroll (stagger capped at 3 × 40ms).
 */
export function ProductBrowseTabs({ tabs, className }: ProductBrowseTabsProps) {
  const usable = React.useMemo(
    () => tabs.filter((tab) => tab.products.length > 0),
    [tabs],
  );
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const tablistId = React.useId();
  const reduceMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLElement>({
    disabled: reduceMotion,
  });
  const entered = inView;

  const resolvedId =
    usable.find((tab) => tab.id === activeId)?.id ?? usable[0]?.id ?? "";
  const active = usable.find((tab) => tab.id === resolvedId) ?? null;

  if (!active) return null;

  return (
    <section
      ref={ref}
      aria-labelledby={`${tablistId}-active-title`}
      className={cn(
        "flex w-full min-w-0 flex-col gap-3.5 md:gap-3.5",
        className,
      )}
    >
      <div
        className="flex min-w-0 flex-col gap-3 md:items-center md:gap-2 md:text-center"
        style={revealItemStyle({ entered, index: 0, reduceMotion })}
      >
        {usable.length > 1 ? (
          <div
            role="tablist"
            aria-label="Product collections"
            className={cn(
              "-mx-(--content-pad) flex min-w-0 items-stretch gap-1 overflow-x-auto overscroll-x-contain scroll-smooth pl-(--content-pad) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              "md:mx-0 md:inline-flex md:w-auto md:max-w-full md:flex-wrap md:justify-center md:overflow-visible md:rounded-full md:border md:border-border md:bg-surface md:p-1 md:pl-1 md:shadow-(--elev-raise)",
            )}
            onKeyDown={(event) => {
              const index = usable.findIndex((tab) => tab.id === active.id);
              if (index < 0) return;
              if (event.key === "ArrowRight") {
                event.preventDefault();
                const next = usable[(index + 1) % usable.length];
                if (next) setActiveId(next.id);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                const next =
                  usable[(index - 1 + usable.length) % usable.length];
                if (next) setActiveId(next.id);
              }
            }}
          >
            <div className="inline-flex shrink-0 items-stretch gap-1 rounded-full border border-border bg-surface p-1 shadow-(--elev-raise) last:mr-(--content-pad) md:min-w-0 md:border-0 md:bg-transparent md:p-0 md:shadow-none md:last:mr-0">
              {usable.map((tab) => {
                const selected = tab.id === active.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`${tablistId}-${tab.id}`}
                    aria-selected={selected}
                    aria-controls={`${tablistId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveId(tab.id)}
                    className={cn(
                      "shrink-0 cursor-pointer rounded-full px-4 py-2.5 text-caption font-medium tracking-tight transition-[background-color,color,transform] duration-(--dur-move) ease-brand sm:px-5",
                      "min-h-11 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:active:scale-[0.98] md:min-h-0 md:py-2",
                      selected
                        ? "bg-text-primary text-background"
                        : "text-text-secondary hover:bg-surface-muted hover:text-text-primary",
                    )}
                  >
                    {tab.label || tabLabel(tab.title)}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex w-full items-end justify-between gap-3 md:max-w-2xl md:flex-col md:items-center md:gap-1">
          <div className="min-w-0 flex flex-col gap-0.5 md:items-center">
            <h2
              id={`${tablistId}-active-title`}
              className="font-display text-section-title font-semibold tracking-tight text-text-primary text-balance"
            >
              {active.title}
            </h2>
            {active.subtitle ? (
              <p className="text-caption text-text-secondary text-pretty md:text-center">
                {active.subtitle}
              </p>
            ) : null}
          </div>
          <Link
            href={active.viewAllHref ?? "/products"}
            className="inline-flex min-h-11 shrink-0 items-center text-caption font-medium text-text-primary underline-offset-4 transition-opacity duration-(--dur-tap) ease-brand hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-0"
          >
            View all →
          </Link>
        </div>
      </div>

      <div
        role="tabpanel"
        id={`${tablistId}-panel`}
        aria-labelledby={`${tablistId}-${active.id}`}
      >
        <ul
          key={active.id}
          role="list"
          aria-label={active.title}
          className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 md:gap-x-3 md:gap-y-5 lg:grid-cols-5 xl:grid-cols-6"
        >
          {active.products.map((product, index) => (
            <li
              key={product.id}
              style={revealItemStyle({ entered, index, reduceMotion })}
            >
              <ProductDiscoveryCard
                product={product}
                priority={index < 4}
                sizes="(min-width: 1280px) 14vw, (min-width: 1024px) 18vw, (min-width: 768px) 22vw, 46vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
