"use client";

import * as React from "react";

import type { CategoryListItem } from "@/features/catalog/types";
import { CategoryCard } from "@/features/storefront/components/category-card";
import { revealItemStyle } from "@/features/storefront/components/reveal";
import { useInViewOnce } from "@/features/storefront/hooks/use-in-view-once";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

export type CategoryShowcaseProps = {
  title: string;
  subtitle?: string;
  categories: CategoryListItem[];
  showCount?: boolean;
  className?: string;
};

/**
 * Shop by Category — compact spotlight grid.
 *
 * Mobile: horizontal snap rail with larger tiles (native shopping feel).
 * Desktop: dense thumbnail grid up to 8 columns.
 * Reveal stagger is capped at 3 × 40ms per design direction.
 */
export function CategoryShowcase({
  title,
  subtitle = "Browse the collections",
  categories,
  showCount = false,
  className,
}: CategoryShowcaseProps) {
  const reduceMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLElement>({
    disabled: reduceMotion,
  });
  const entered = inView;

  const headingId = "category-showcase-heading";

  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      className={cn("flex w-full min-w-0 flex-col gap-3.5 md:gap-5", className)}
    >
      <header
        className="flex flex-col items-start gap-1 text-left md:mx-auto md:max-w-2xl md:items-center md:gap-1.5 md:text-center"
        style={revealItemStyle({ entered, index: 0, reduceMotion })}
      >
        <h2
          id={headingId}
          className="font-display text-section-title font-semibold tracking-tight text-text-primary uppercase text-balance"
        >
          {title}
        </h2>
        {subtitle ? (
          <p className="text-caption text-text-secondary text-pretty">
            {subtitle}
          </p>
        ) : null}
      </header>

      {/*
        Mobile rail: min-w-0 keeps the row from expanding the page width.
        End spacer (last:mr) restores trailing pad — flex ignores padding-right
        when computing scrollWidth, which is what looked like a hard clip.
      */}
      <ul
        role="list"
        aria-label={title}
        className={cn(
          "-mx-(--content-pad) flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-1 pl-(--content-pad) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "md:mx-0 md:grid md:snap-none md:grid-cols-6 md:gap-x-2.5 md:gap-y-4 md:overflow-visible md:px-0 md:pb-0 md:pl-0 lg:grid-cols-8 lg:gap-x-4 lg:gap-y-5",
        )}
      >
        {categories.map((category, index) => (
          <li
            key={category.id}
            className="w-[6.75rem] shrink-0 snap-start last:mr-(--content-pad) md:w-auto md:min-w-0 md:shrink md:last:mr-0"
            style={revealItemStyle({ entered, index, reduceMotion })}
          >
            <CategoryCard
              category={category}
              showCount={showCount}
              priority={index < 8}
              sizes="(min-width: 768px) 9vw, 96px"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
