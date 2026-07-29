"use client";

import Image from "next/image";
import * as React from "react";

import type { ProductListItem } from "@/features/catalog/types";
import { ProductCard } from "@/features/storefront/components/product-card";
import { cn } from "@/lib/utils";

export type PdpExploreGalleryShot = {
  id: string;
  url: string;
  alt: string;
};

export type PdpExplorePanelProps = {
  related: ProductListItem[];
  departmentName?: string | null;
  collection: ProductListItem[];
  trending: ProductListItem[];
  galleryShots: PdpExploreGalleryShot[];
  className?: string;
};

type ExploreTabId = "related" | "collection" | "trending" | "wild";

type ExploreTab = {
  id: ExploreTabId;
  label: string;
};

/**
 * Single discovery surface — switch Related / Collection / Trending / In the wild
 * without stacking four long sections.
 */
export function PdpExplorePanel({
  related,
  departmentName,
  collection,
  trending,
  galleryShots,
  className,
}: PdpExplorePanelProps) {
  const tablistId = React.useId();
  const wildShots = galleryShots.slice(0, 8);

  const tabs = React.useMemo(() => {
    const next: ExploreTab[] = [];
    if (related.length > 0) {
      next.push({
        id: "related",
        label: departmentName ? `More in ${departmentName}` : "More to explore",
      });
    }
    if (collection.length > 0) {
      next.push({ id: "collection", label: "Collection" });
    }
    if (trending.length > 0) {
      next.push({ id: "trending", label: "Trending" });
    }
    if (wildShots.length > 0) {
      next.push({ id: "wild", label: "In the wild" });
    }
    return next;
  }, [related.length, collection.length, trending.length, wildShots.length, departmentName]);

  const [activeId, setActiveId] = React.useState<ExploreTabId | null>(null);
  const resolvedId =
    tabs.find((tab) => tab.id === activeId)?.id ?? tabs[0]?.id ?? null;

  if (!resolvedId || tabs.length === 0) return null;

  const productsByTab: Record<Exclude<ExploreTabId, "wild">, ProductListItem[]> =
    {
      related,
      collection,
      trending,
    };

  return (
    <section
      aria-label="Explore more"
      className={cn(
        "mt-0 border-t-0 pt-0",
        className,
      )}
    >
      <p className="mb-2 text-[0.625rem] font-medium tracking-[0.1em] text-text-secondary uppercase">
        Explore
      </p>

      {tabs.length > 1 ? (
        <div
          role="tablist"
          aria-label="Explore sections"
          className="-mx-(--content-pad) mb-3 flex gap-0 overflow-x-auto border-b border-rule px-(--content-pad) [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
          onKeyDown={(event) => {
            const index = tabs.findIndex((tab) => tab.id === resolvedId);
            if (index < 0) return;
            if (event.key === "ArrowRight") {
              event.preventDefault();
              const next = tabs[(index + 1) % tabs.length];
              if (next) setActiveId(next.id);
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              const next = tabs[(index - 1 + tabs.length) % tabs.length];
              if (next) setActiveId(next.id);
            }
          }}
        >
          {tabs.map((tab) => {
            const selected = tab.id === resolvedId;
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
                  "-mb-px shrink-0 border-b-2 px-2.5 py-2 text-[0.625rem] font-medium tracking-[0.06em] uppercase transition-colors first:pl-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:px-3 sm:first:pl-0",
                  selected
                    ? "border-text-primary text-text-primary"
                    : "border-transparent text-text-secondary hover:text-text-primary",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      ) : (
        <h2 className="mb-3 text-[0.625rem] font-medium tracking-[0.08em] text-text-secondary uppercase">
          {tabs[0]?.label}
        </h2>
      )}

      <div
        role="tabpanel"
        id={`${tablistId}-panel`}
        aria-labelledby={`${tablistId}-${resolvedId}`}
      >
        {resolvedId === "wild" ? (
          <ul className="grid grid-cols-4 gap-1 sm:grid-cols-6 md:grid-cols-8 md:gap-1.5">
            {wildShots.map((shot) => (
              <li
                key={shot.id}
                className="relative aspect-square overflow-hidden bg-surface-muted"
              >
                <Image
                  src={shot.url}
                  alt={shot.alt}
                  fill
                  sizes="(min-width: 768px) 11vw, 25vw"
                  className="object-cover"
                  unoptimized={shot.url.startsWith("/uploads/")}
                />
              </li>
            ))}
          </ul>
        ) : (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {productsByTab[resolvedId].map((product, index) => (
              <li key={product.id} className="min-w-0">
                <ProductCard
                  product={product}
                  priority={index < 4}
                  compact
                  sizes="(min-width: 1280px) 16vw, (min-width: 768px) 20vw, 45vw"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
