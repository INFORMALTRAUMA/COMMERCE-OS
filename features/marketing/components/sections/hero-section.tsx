"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import type { HeroContent } from "@/features/marketing/types";
import { cn } from "@/lib/utils";

type HeroSectionProps = {
  content: HeroContent;
  /** Only the first hero on a page may own the h1. */
  headingLevel?: 1 | 2;
  /** LCP candidate — true for the topmost section only. */
  priority?: boolean;
  /** Small uppercase line above the headline — usually the department. */
  eyebrow?: string;
};

/**
 * Hero — full-bleed photograph, contained copy.
 *
 * Height stops short of the viewport on purpose. A full-height hero looks
 * spectacular in a screenshot and converts badly, because nothing tells the
 * shopper there is more below; leaving the next band's edge visible is what
 * makes the page read as scrollable.
 *
 * Presence cues (image drift, copy settle, scroll cue) are transform/opacity
 * only and collapse under prefers-reduced-motion.
 */
export function HeroSection({
  content,
  headingLevel = 1,
  priority = false,
  eyebrow,
}: HeroSectionProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const hasImage = Boolean(content.imageUrl);
  const hasSecondary = Boolean(
    content.secondaryCtaLabel && content.secondaryCtaHref,
  );
  const reduceMotion = usePrefersReducedMotion();
  const [cueVisible, setCueVisible] = React.useState(false);
  const [cueDismissed, setCueDismissed] = React.useState(false);

  React.useEffect(() => {
    if (reduceMotion || cueDismissed) return;

    const showTimer = window.setTimeout(() => setCueVisible(true), 1200);

    function onScroll() {
      if (window.scrollY > 24) {
        setCueDismissed(true);
        setCueVisible(false);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(showTimer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduceMotion, cueDismissed]);

  return (
    <section
      className={cn(
        "relative isolate flex w-full flex-col justify-end overflow-hidden bg-surface-muted",
        hasImage
          ? // Mobile: clear the fixed tab bar so CTAs sit in the thumb zone;
            // desktop height is unchanged.
            "min-h-[calc(100svh-var(--bottom-nav-clearance)-8.25rem)] md:min-h-[62svh]"
          : "min-h-[46svh] md:min-h-[48svh]",
      )}
    >
      {content.imageUrl ? (
        <>
          {/*
            Drift the wrapper, not the Image node, so LCP decode stays untouched.
            motion-safe gates the cue for prefers-reduced-motion.
          */}
          <div className="absolute inset-0 motion-safe:animate-[hero-image-drift_20s_var(--ease)_forwards]">
            <Image
              src={content.imageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="100vw"
              priority={priority}
              unoptimized={content.imageUrl.startsWith("/uploads/")}
            />
          </div>
          <div
            className="absolute inset-0"
            style={{ background: "var(--scrim)" }}
            aria-hidden
          />
        </>
      ) : null}

      <div className="relative w-full">
        {hasImage ? (
          <div
            className="pointer-events-none absolute inset-x-0 -top-16 bottom-0"
            style={{ background: "var(--scrim-copy)" }}
            aria-hidden
          />
        ) : null}
        <div className="relative mx-auto w-full max-w-(--content-max) px-(--content-pad) pt-12 pb-[calc(1.25rem+var(--bottom-nav-clearance))] md:pt-24 md:pb-14">
          {/* Copy settle: 3 steps × 40ms — eyebrow+headline, sub, CTAs */}
          <div className="motion-safe:animate-[hero-copy-settle_var(--dur-move)_var(--ease)_both]">
            {eyebrow ? (
              <p
                className={cn(
                  "mb-3 text-eyebrow uppercase",
                  hasImage ? "text-on-image-muted" : "text-text-secondary",
                )}
              >
                {eyebrow}
              </p>
            ) : null}
            <Heading
              className={cn(
                "max-w-3xl font-display text-display font-semibold text-balance",
                hasImage ? "text-on-image" : "text-text-primary",
              )}
            >
              {content.headline}
            </Heading>
          </div>

          {content.subheadline ? (
            <p
              className={cn(
                "mt-3 max-w-md text-body motion-safe:animate-[hero-copy-settle_var(--dur-move)_var(--ease)_both] motion-safe:[animation-delay:40ms] md:mt-4",
                hasImage ? "text-on-image-muted" : "text-text-secondary",
              )}
            >
              {content.subheadline}
            </p>
          ) : null}

          {/*
            One solid action, one quiet one. Two buttons of equal weight is two
            decisions, and a hero exists to prompt exactly one.
          */}
          <div className="mt-6 flex flex-col items-stretch gap-3 motion-safe:animate-[hero-copy-settle_var(--dur-move)_var(--ease)_both] motion-safe:[animation-delay:80ms] md:mt-8 sm:flex-row sm:items-center sm:gap-6">
            <Button
              asChild
              size="lg"
              className="w-full transition-transform duration-(--dur-tap) ease-brand motion-safe:hover:scale-[1.02] sm:w-auto"
            >
              <Link href={content.ctaHref}>{content.ctaLabel}</Link>
            </Button>
            {hasSecondary ? (
              <Link
                href={content.secondaryCtaHref as string}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center px-1 text-body underline-offset-4 transition-opacity duration-(--dur-tap) ease-brand hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:justify-start",
                  hasImage ? "text-on-image" : "text-text-primary",
                )}
              >
                {content.secondaryCtaLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      {hasImage && !reduceMotion && !cueDismissed ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-3 flex justify-center transition-opacity duration-(--dur-move) ease-brand md:bottom-4",
            cueVisible ? "opacity-100" : "opacity-0",
          )}
          aria-hidden
        >
          <div
            className={cn(
              "flex flex-col items-center gap-1",
              cueVisible &&
                "motion-safe:animate-[hero-scroll-cue_2.4s_var(--ease)_2]",
            )}
          >
            <span
              className={cn(
                "h-px w-6",
                hasImage ? "bg-on-image/50" : "bg-border",
              )}
            />
            <ChevronDown
              className={cn(
                "size-4",
                hasImage ? "text-on-image/55" : "text-text-secondary",
              )}
              strokeWidth={1.5}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
