"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import type { TestimonialsContent } from "@/features/marketing/types";
import { revealItemStyle } from "@/features/storefront/components/reveal";
import { useInViewOnce } from "@/features/storefront/hooks/use-in-view-once";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

type TestimonialsSectionProps = {
  content: TestimonialsContent;
};

/**
 * Testimonials — featured quote + review rail.
 * Mobile: horizontal snap cards. Desktop: auto-fit grid (unchanged).
 */
export function TestimonialsSection({ content }: TestimonialsSectionProps) {
  const items = content.items;
  const reduceMotion = usePrefersReducedMotion();
  const headingId = React.useId();
  const { ref: bandRef, inView } = useInViewOnce<HTMLElement>({
    disabled: reduceMotion,
  });
  const entered = inView;

  const featured = items[0];
  const rail = items.slice(1);

  if (items.length === 0 || !featured) return null;

  const titleParts = content.title.trim().split(/\s+/);
  const accentIndex =
    titleParts.findIndex((word) => /think|about|love|say/i.test(word)) >= 0
      ? titleParts.findIndex((word) => /think|about|love|say/i.test(word))
      : Math.min(1, titleParts.length - 1);

  const featuredRating = Math.min(5, Math.max(1, featured.rating ?? 5));

  return (
    <section
      ref={bandRef}
      aria-labelledby={headingId}
      className="flex w-full min-w-0 flex-col gap-4 md:gap-4"
    >
      <header
        className="text-left md:mx-auto md:max-w-2xl md:text-center"
        style={revealItemStyle({ entered, index: 0, reduceMotion })}
      >
        <h2
          id={headingId}
          className="font-display text-[1.25rem] font-semibold tracking-tight text-text-primary text-balance md:text-[1.35rem]"
        >
          {titleParts.map((word, index) => {
            const accent = index === accentIndex;
            return (
              <span key={`${word}-${index}`} className="inline">
                {index > 0 ? " " : null}
                <span
                  className={cn(
                    accent &&
                      "relative text-primary after:absolute after:inset-x-0 after:-bottom-0.5 after:mx-auto after:h-0.5 after:w-[70%] after:rounded-full after:bg-primary",
                  )}
                >
                  {word}
                </span>
              </span>
            );
          })}
        </h2>
      </header>

      <figure
        className="flex w-full flex-col items-start gap-2.5 text-left md:mx-auto md:max-w-xl md:items-center md:gap-2 md:text-center"
        style={revealItemStyle({ entered, index: 1, reduceMotion })}
      >
        <blockquote className="font-display text-[1.0625rem] leading-snug font-semibold tracking-tight text-text-primary text-balance md:text-[1.0625rem]">
          <span className="text-text-primary/30" aria-hidden>
            “
          </span>
          {featured.quote}
          <span className="text-text-primary/30" aria-hidden>
            ”
          </span>
        </blockquote>
        <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-0.5 md:justify-center">
          <div
            className="flex items-center gap-0.5 text-primary"
            aria-label={`${featuredRating} out of 5 stars`}
          >
            {Array.from({ length: 5 }, (_, star) => (
              <Star
                key={star}
                className="size-2.5"
                strokeWidth={1.5}
                fill={star < featuredRating ? "currentColor" : "none"}
                aria-hidden
              />
            ))}
          </div>
          <p className="text-[0.8125rem] text-text-primary md:text-[0.75rem]">
            <span className="font-medium">{featured.author}</span>
            {featured.role ? (
              <span className="text-text-secondary"> · {featured.role}</span>
            ) : null}
          </p>
        </figcaption>
      </figure>

      {rail.length > 0 ? (
        <div
          className="flex w-full min-w-0 flex-col gap-2.5"
          style={revealItemStyle({ entered, index: 2, reduceMotion })}
        >
          <p className="text-[0.6875rem] text-text-secondary uppercase tracking-[0.12em]">
            More from the studio
          </p>

          <ul
            role="list"
            aria-label="More reviews"
            className={cn(
              "-mx-(--content-pad) flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-1 pl-(--content-pad) [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              "md:mx-0 md:grid md:snap-none md:gap-3 md:overflow-visible md:px-0 md:pb-0 md:pl-0 md:[grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr))]",
            )}
          >
            {rail.map((item, index) => {
              const rating = Math.min(5, Math.max(1, item.rating ?? 5));
              return (
                <li
                  key={`${item.author}-${index}`}
                  className="w-[min(85%,20rem)] shrink-0 snap-start last:mr-(--content-pad) md:w-auto md:min-w-0 md:shrink md:last:mr-0"
                >
                  <article
                    className={cn(
                      "group/card flex h-full flex-col gap-2 rounded-[var(--radius-lg)] border border-rule bg-surface px-3.5 py-3 shadow-[0_1px_2px_rgb(28_25_23/0.04)]",
                      "md:gap-1.5 md:rounded-none md:border-0 md:border-t md:border-text-primary/70 md:bg-transparent md:px-0 md:pt-2.5 md:shadow-none",
                      "md:transition-transform md:duration-(--dur-move) md:ease-brand motion-safe:md:hover:-translate-y-0.5",
                    )}
                  >
                    <div
                      className="flex items-center gap-0.5 text-primary"
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, star) => (
                        <Star
                          key={star}
                          className="size-2.5 md:size-2"
                          strokeWidth={1.5}
                          fill={star < rating ? "currentColor" : "none"}
                          aria-hidden
                        />
                      ))}
                    </div>
                    <blockquote className="line-clamp-4 text-[0.875rem] leading-snug text-text-primary text-pretty md:line-clamp-3 md:text-[0.75rem]">
                      {item.quote}
                    </blockquote>
                    <footer className="mt-auto flex items-baseline justify-between gap-2">
                      <span className="truncate text-[0.75rem] font-medium text-text-primary md:text-[0.6875rem]">
                        {item.author}
                      </span>
                      {item.role ? (
                        <span className="shrink-0 text-[0.6875rem] text-text-secondary md:text-[0.625rem]">
                          {item.role}
                        </span>
                      ) : null}
                    </footer>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="flex justify-start md:justify-center">
        <Link
          href="/products"
          className={cn(
            "inline-flex min-h-11 items-center justify-center border-b border-text-primary px-0.5 pb-px text-[0.875rem] font-medium text-text-primary md:min-h-7 md:text-[0.75rem]",
            "transition-[opacity,transform] duration-(--dur-tap) ease-brand hover:opacity-70 active:translate-y-px",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          )}
        >
          Browse the collection →
        </Link>
      </div>
    </section>
  );
}
