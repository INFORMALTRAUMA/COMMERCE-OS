"use client";

import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  trackBannerClick,
  useBannerImpression,
} from "@/features/marketing/components/use-banner-analytics";
import type { BannerView } from "@/features/marketing/types";

type BannerSlideProps = {
  banner: BannerView;
  /** When true, skip analytics (admin preview). */
  preview?: boolean;
  /** LCP candidate — first slide only. */
  priority?: boolean;
};

function BannerSlide({
  banner,
  preview = false,
  priority = false,
}: BannerSlideProps) {
  useBannerImpression(banner, { enabled: !preview });

  return (
    <article
      aria-label={banner.headline ?? banner.name}
      className="relative isolate flex min-h-[16rem] flex-col justify-end overflow-hidden bg-surface-muted sm:min-h-[20rem] lg:min-h-[24rem]"
    >
      {banner.mobileImageUrl ? (
        <Image
          src={banner.mobileImageUrl}
          alt={banner.alt ?? banner.headline ?? banner.name}
          fill
          className="object-cover md:hidden"
          sizes="100vw"
          priority={priority}
          unoptimized={banner.mobileImageUrl.startsWith("/uploads/")}
        />
      ) : null}
      <Image
        src={banner.desktopImageUrl}
        alt={banner.alt ?? banner.headline ?? banner.name}
        fill
        className={
          banner.mobileImageUrl
            ? "hidden object-cover md:block"
            : "object-cover"
        }
        sizes="100vw"
        priority={priority}
        unoptimized={banner.desktopImageUrl.startsWith("/uploads/")}
      />
      {/*
        Mood over the whole photograph, contrast only behind the copy. Applying
        the copy scrim across the entire image turns a bright product shot into
        mud, and the image stops selling anything.

        The copy scrim is anchored to the copy block rather than to a fraction of
        the image, so it cannot drift off the text when the headline runs to two
        lines or the banner changes height.
      */}
      <div
        className="absolute inset-0"
        style={{ background: "var(--scrim)" }}
        aria-hidden
      />
      <div className="relative z-10 mt-auto w-full">
        <div
          className="pointer-events-none absolute inset-x-0 -top-14 bottom-0"
          style={{ background: "var(--scrim-copy)" }}
          aria-hidden
        />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-start gap-3 px-4 py-8 md:px-6">
          {banner.headline ? (
            // Promotional copy, not document structure — keeps the single h1 intact.
            <p className="max-w-xl font-display text-page-title font-semibold tracking-tight text-on-image">
              {banner.headline}
            </p>
          ) : null}
          {banner.subheadline ? (
            <p className="max-w-lg text-body text-on-image-muted">
              {banner.subheadline}
            </p>
          ) : null}
          {banner.ctaLabel && banner.ctaHref ? (
            <Button asChild size="lg" className="mt-2">
              <Link
                href={banner.ctaHref}
                onClick={() => {
                  if (!preview) trackBannerClick(banner);
                }}
              >
                {banner.ctaLabel}
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

type BannerCarouselProps = {
  banners: BannerView[];
  preview?: boolean;
  /** False when the carousel sits below the fold (something else is the LCP). */
  eager?: boolean;
};

/**
 * Renders ordered marketing banners with mobile/desktop images + CTA.
 *
 * Each banner is its own band, separated by the band gap. Stacked flush they
 * read as one confused image; separated they read as a sequence of spreads.
 */
export function BannerCarousel({
  banners,
  preview = false,
  eager = true,
}: BannerCarouselProps) {
  if (banners.length === 0) return null;

  return (
    <section
      aria-label="Promotional banners"
      className="mt-(--band-gap) flex w-full flex-col gap-(--band-gap)"
    >
      {banners.map((banner, index) => (
        <BannerSlide
          key={banner.id}
          banner={banner}
          preview={preview}
          priority={eager && index === 0}
        />
      ))}
    </section>
  );
}
