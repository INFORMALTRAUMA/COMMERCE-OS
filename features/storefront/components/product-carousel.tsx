"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";

import { ProductDiscoveryCard } from "@/features/storefront/components/product-discovery-card";
import type { ProductListItem } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

type ProductCarouselProps = {
  label: string;
  products: ProductListItem[];
  headingId?: string;
  className?: string;
};

/**
 * Dense horizontal discovery rail.
 *
 * Stays inside the parent pad (no content-pad bleed) so rails never clip
 * the first card when the page uses tighter padding than --content-pad.
 */
export function ProductCarousel({
  label,
  products,
  headingId,
  className,
}: ProductCarouselProps) {
  const scrollerRef = React.useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);
  const autoId = React.useId();
  const titleId = headingId ?? autoId;

  const syncEdges = React.useEffectEvent(() => {
    const node = scrollerRef.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    setCanPrev(node.scrollLeft > 4);
    setCanNext(node.scrollLeft < max - 4);
  });

  React.useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    syncEdges();
    const onScroll = () => syncEdges();
    node.addEventListener("scroll", onScroll, { passive: true });
    const observer = new ResizeObserver(() => syncEdges());
    observer.observe(node);
    return () => {
      node.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [products.length]);

  function scrollByPage(direction: -1 | 1) {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({
      left: Math.max(node.clientWidth * 0.7, 200) * direction,
      behavior: "smooth",
    });
  }

  if (products.length === 0) return null;

  return (
    <section
      aria-labelledby={titleId}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      <div className="flex items-center justify-between gap-3 border-t border-rule pt-5 md:pt-6">
        <h2
          id={titleId}
          className="text-[0.625rem] font-medium tracking-[0.1em] text-text-secondary uppercase"
        >
          {label}
        </h2>
        <div className="hidden items-center sm:flex">
          <button
            type="button"
            className="flex size-7 items-center justify-center text-text-primary transition-opacity disabled:opacity-30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-label="Previous products"
            disabled={!canPrev}
            onClick={() => scrollByPage(-1)}
          >
            <ChevronLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
          </button>
          <button
            type="button"
            className="flex size-7 items-center justify-center text-text-primary transition-opacity disabled:opacity-30 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-label="Next products"
            disabled={!canNext}
            onClick={() => scrollByPage(1)}
          >
            <ChevronRight className="size-3.5" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </div>

      <ul
        ref={scrollerRef}
        className="flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-1 [scrollbar-width:none] md:gap-2.5 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product, index) => (
          <li
            key={product.id}
            className="w-[9.5rem] shrink-0 snap-start sm:w-[11rem] md:w-[12rem] lg:w-[13rem]"
          >
            <ProductDiscoveryCard
              product={product}
              priority={index < 4}
              sizes="(min-width: 1024px) 13rem, (min-width: 640px) 11rem, 9.5rem"
              className="gap-0.5"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
