import Image from "next/image";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * MediaFrame — every image in the storefront goes through here.
 *
 * Two crops exist and no others: `portrait` (4:5) for product and department,
 * `editorial` (3:2) for hero and promotional bands. One crop rule is something
 * a shop owner can actually follow.
 *
 * The frame reserves its aspect ratio before the image loads, so layout shift
 * is designed out rather than patched later.
 *
 * When there is no image it renders a dignified typographic tile instead of a
 * grey hole. Owners shipping without images is a certainty, not a risk.
 */
type MediaFrameProps = {
  src?: string | null;
  alt: string;
  ratio?: "portrait" | "editorial" | "square" | "fill";
  /** Only the true LCP image on a page should set this. */
  priority?: boolean;
  sizes?: string;
  /** Shown in place of the image when `src` is empty. */
  fallbackLabel?: string;
  /**
   * `mood` darkens the photograph for atmosphere and is NOT strong enough to
   * carry text. Anything with copy on top of it must use `copy`, which is
   * measured to hold AA even over a white image.
   */
  scrim?: "none" | "mood" | "copy";
  className?: string;
  children?: React.ReactNode;
};

const ratioClass = {
  portrait: "aspect-[4/5] w-full",
  editorial: "aspect-[3/2] w-full",
  square: "aspect-square w-full",
  fill: "h-full w-full",
} as const;

function MediaFrame({
  src,
  alt,
  ratio = "portrait",
  priority = false,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  fallbackLabel,
  scrim = "none",
  className,
  children,
}: MediaFrameProps) {
  const hasImage = Boolean(src);
  const carriesCopy = scrim === "copy";

  return (
    <div
      data-slot="media-frame"
      className={cn(
        "relative isolate overflow-hidden",
        // A frame that carries copy must guarantee legibility even with no
        // photograph, so it falls back to an ink ground rather than a pale one
        // that would leave white text invisible.
        carriesCopy && !hasImage ? "bg-image-absent" : "bg-surface-muted",
        ratioClass[ratio],
        className,
      )}
    >
      {hasImage ? (
        <Image
          src={src as string}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
          unoptimized={(src as string).startsWith("/uploads/")}
        />
      ) : carriesCopy ? null : (
        <div className="absolute inset-0 flex items-end p-4">
          <span className="text-eyebrow text-text-secondary uppercase">
            {fallbackLabel ?? alt}
          </span>
        </div>
      )}
      {hasImage && scrim !== "none" ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: carriesCopy ? "var(--scrim-copy)" : "var(--scrim)",
          }}
          aria-hidden
        />
      ) : null}
      {children}
    </div>
  );
}

export { MediaFrame };
