"use client";

import {
  Headphones,
  PackageCheck,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Truck,
  Utensils,
  BedDouble,
  Gift,
  Lamp,
  Flame,
  Sofa,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { searchConfig } from "@/config/search.config";
import { openStorefrontSearch } from "@/features/search/lib/open-search";
import { revealItemStyle } from "@/features/storefront/components/reveal";
import { useInViewOnce } from "@/features/storefront/hooks/use-in-view-once";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

const NEED_ICONS = [
  Utensils,
  BedDouble,
  Gift,
  Lamp,
  Flame,
  Sofa,
] as const;

/**
 * Trust + intent — compact editorial band on muted paper.
 *
 * Mobile: wrapping trust chips + full-width need rows (thumb-first).
 * Desktop: two-column editorial layout (unchanged).
 */
export function TrustStrip() {
  const items = [
    { label: "Secure checkout", Icon: ShieldCheck },
    { label: "Easy returns", Icon: RefreshCw },
    { label: "Free shipping", Icon: Truck },
    { label: "Real support", Icon: Headphones },
    { label: "Studio warranty", Icon: PackageCheck },
  ] as const;

  const reduceMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLElement>({
    disabled: reduceMotion,
  });
  const entered = inView;

  return (
    <section ref={ref} aria-label="Trust and shop by need" className="w-full min-w-0">
      <div className="grid w-full min-w-0 gap-5 md:grid-cols-2 md:gap-6 lg:gap-8">
        <div
          className="flex min-w-0 flex-col gap-3"
          style={revealItemStyle({ entered, index: 0, reduceMotion })}
        >
          <div className="flex flex-col gap-0.5">
            <div
              className="flex items-center gap-0.5 text-primary"
              aria-label="Rated 5 out of 5"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <Star
                  key={index}
                  className="size-2.5 fill-current"
                  strokeWidth={0}
                  aria-hidden
                />
              ))}
            </div>
            <h2 className="font-display text-[1.2rem] font-semibold tracking-tight text-text-primary md:text-[1.25rem]">
              Shop with confidence
            </h2>
            <p className="max-w-sm text-[0.8125rem] leading-snug text-text-secondary text-pretty md:text-[0.75rem]">
              Quiet assurances for every order.
            </p>
          </div>

          {/* Mobile: wrap so chips never clip the viewport. Desktop: stacked rows. */}
          <ul
            className={cn(
              "flex flex-wrap gap-2",
              "md:flex-col md:flex-nowrap md:gap-0.5",
            )}
          >
            {items.map(({ label, Icon }, index) => (
              <li
                key={label}
                className="group/trust md:flex md:items-center md:gap-2.5 md:py-1.5"
                style={revealItemStyle({
                  entered,
                  index: Math.min(index, 2),
                  reduceMotion,
                })}
              >
                <span
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border border-rule bg-surface px-3.5 text-[0.8125rem] font-medium tracking-tight text-text-primary shadow-[0_1px_2px_rgb(28_25_23/0.04)]",
                    "md:size-7 md:min-h-0 md:justify-center md:gap-0 md:rounded-full md:px-0 md:shadow-none md:transition-transform md:duration-(--dur-move) md:ease-brand motion-safe:md:group-hover/trust:scale-105",
                  )}
                >
                  <Icon className="size-3.5" strokeWidth={1.5} aria-hidden />
                  <span className="md:hidden">{label}</span>
                </span>
                <span className="hidden text-[0.8125rem] font-medium tracking-tight text-text-primary md:inline">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div
          className="flex min-w-0 flex-col gap-3 border-t border-rule pt-4 md:gap-2.5 md:border-t-0 md:border-l md:pt-0 md:pl-6 lg:pl-8"
          style={revealItemStyle({ entered, index: 1, reduceMotion })}
        >
          <div className="flex flex-col gap-0.5">
            <p className="text-[0.6875rem] text-text-secondary uppercase tracking-[0.12em]">
              Start here
            </p>
            <h2 className="font-display text-[1.2rem] font-semibold tracking-tight text-text-primary md:text-[1.25rem]">
              Shop by need
            </h2>
          </div>

          <button
            type="button"
            onClick={openStorefrontSearch}
            className={cn(
              "group/search flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-md border border-rule bg-surface px-3 text-left shadow-[0_1px_2px_rgb(28_25_23/0.04)] md:min-h-9 md:rounded-none md:border-0 md:border-b md:bg-transparent md:px-0 md:pb-1.5 md:shadow-none",
              "transition-colors duration-(--dur-tap) ease-brand",
              "hover:border-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hover:border-text-primary",
            )}
          >
            <Search
              className="size-4 shrink-0 text-text-secondary md:size-3.5"
              strokeWidth={1.5}
              aria-hidden
            />
            <span className="flex-1 text-[0.875rem] text-text-secondary md:text-[0.8125rem]">
              Search by need, product, or room…
            </span>
            <kbd className="hidden font-mono text-[0.625rem] text-text-secondary md:inline">
              /
            </kbd>
          </button>

          <ul className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
            {searchConfig.shopByNeed.map((need, index) => {
              const Icon = NEED_ICONS[index] ?? Gift;
              return (
                <li
                  key={need.label}
                  style={revealItemStyle({
                    entered,
                    index: Math.min(index, 2),
                    reduceMotion,
                  })}
                >
                  <Link
                    href={need.href}
                    className={cn(
                      "group/need flex min-h-12 items-center gap-2.5 border-b border-rule py-2.5 md:min-h-9 md:gap-2 md:py-2",
                      "transition-colors duration-(--dur-move) ease-brand",
                      "hover:border-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                  >
                    <Icon
                      className="size-4 shrink-0 text-text-primary transition-transform duration-(--dur-move) ease-brand motion-safe:group-hover/need:scale-110 md:size-3.5"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 text-[0.875rem] leading-snug font-medium tracking-tight text-text-primary md:truncate md:text-[0.8125rem]">
                      {need.label}
                      <span className="font-normal text-text-secondary">
                        {" "}
                        · {need.hint}
                      </span>
                    </span>
                    <span
                      aria-hidden
                      className="shrink-0 text-[0.8125rem] text-text-secondary transition-transform duration-(--dur-move) ease-brand motion-safe:group-hover/need:translate-x-0.5 md:text-[0.75rem]"
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
