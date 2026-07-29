import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { PromoContent } from "@/features/marketing/types";
import { cn } from "@/lib/utils";

type PromoSectionProps = {
  content: PromoContent;
};

/**
 * Featured Collection — editorial weight between product rails.
 *
 * Full-bleed photography with restrained copy. Never another hero: height is
 * deliberately shorter than the homepage hero so the fold still belongs to one
 * image only.
 */
export function PromoSection({ content }: PromoSectionProps) {
  const hasCta = Boolean(content.ctaLabel && content.ctaHref);
  const hasImage = Boolean(content.imageUrl);

  return (
    <section
      className={cn(
        "relative isolate mt-(--band-gap) flex w-full overflow-hidden",
        hasImage
          ? "min-h-[32svh] md:min-h-[36svh]"
          : "bg-surface-muted",
      )}
    >
      {content.imageUrl ? (
        <>
          <Image
            src={content.imageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="100vw"
            loading="lazy"
            unoptimized={content.imageUrl.startsWith("/uploads/")}
          />
          <div
            className="absolute inset-0"
            style={{ background: "var(--scrim)" }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-xl md:max-w-2xl"
            style={{ background: "var(--scrim-copy)" }}
            aria-hidden
          />
        </>
      ) : null}

      <div className="relative mx-auto flex w-full max-w-(--content-max) flex-col justify-end px-(--content-pad) py-12 md:py-16">
        <p
          className={cn(
            "mb-3 text-eyebrow uppercase tracking-[0.12em]",
            hasImage ? "text-on-image-muted" : "text-text-secondary",
          )}
        >
          Featured collection
        </p>
        <h2
          className={cn(
            "max-w-xl font-display text-section-title font-semibold text-balance md:text-display",
            hasImage ? "text-on-image" : "text-text-primary",
          )}
        >
          {content.title}
        </h2>
        <p
          className={cn(
            "mt-3 max-w-md text-body text-pretty",
            hasImage ? "text-on-image-muted" : "text-text-secondary",
          )}
        >
          {content.body}
        </p>
        {hasCta ? (
          <div className="mt-7">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href={content.ctaHref as string}>{content.ctaLabel}</Link>
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
