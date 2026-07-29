"use client";

import Image from "next/image";
import * as React from "react";
import { Heart, ZoomIn } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { MediaFrame } from "@/components/editorial";
import type { ProductImage } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  productName: string;
  images: ProductImage[];
  wishlisted?: boolean;
  onWishlist?: () => void;
};

function orderImages(images: ProductImage[]): ProductImage[] {
  if (images.length === 0) return [];
  const primary = images.find((image) => image.isPrimary);
  if (!primary) return images;
  return [primary, ...images.filter((image) => image.id !== primary.id)];
}

function ThumbButton({
  image,
  productName,
  index,
  total,
  selected,
  onSelect,
  onPreview,
  onClearPreview,
  className,
}: {
  image: ProductImage;
  productName: string;
  index: number;
  total: number;
  selected: boolean;
  onSelect: () => void;
  onPreview?: () => void;
  onClearPreview?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      onMouseEnter={onPreview}
      onMouseLeave={onClearPreview}
      onFocus={onPreview}
      onBlur={onClearPreview}
      className={cn(
        "group/thumb relative block shrink-0 overflow-hidden rounded-md bg-surface-muted transition-opacity focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected
          ? "ring-1 ring-text-primary ring-offset-2"
          : "opacity-55 hover:opacity-100",
        className,
      )}
      aria-label={`Image ${index + 1} of ${total}`}
    >
      <span className="relative block aspect-square w-full">
        <Image
          src={image.url}
          alt={image.alt ?? productName}
          fill
          sizes="56px"
          className="object-cover"
          unoptimized={image.url.startsWith("/uploads/")}
        />
      </span>
    </button>
  );
}

/**
 * PDP gallery — rounded thumbs, selected ring, zoom + wishlist controls.
 */
export function ProductGallery({
  productName,
  images,
  wishlisted = false,
  onWishlist,
}: ProductGalleryProps) {
  const ordered = React.useMemo(() => orderImages(images), [images]);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [previewIndex, setPreviewIndex] = React.useState<number | null>(null);
  const [zoomOpen, setZoomOpen] = React.useState(false);

  React.useEffect(() => {
    setActiveIndex(0);
    setPreviewIndex(null);
  }, [ordered]);

  if (ordered.length === 0) {
    return (
      <MediaFrame
        alt={productName}
        ratio="square"
        fallbackLabel={productName}
        className="w-full rounded-none"
      />
    );
  }

  const displayIndex = previewIndex ?? activeIndex;
  const display = ordered[displayIndex] ?? ordered[0]!;
  const zoomed = ordered[activeIndex] ?? ordered[0]!;
  const hasThumbs = ordered.length > 1;

  return (
    <div className="w-full">
      <div className="flex items-stretch gap-3">
        {hasThumbs ? (
          <div
            className="hidden w-14 shrink-0 flex-col gap-2 md:flex"
            role="tablist"
            aria-label="Product images"
            aria-orientation="vertical"
          >
            {ordered.map((image, index) => (
              <ThumbButton
                key={image.id}
                image={image}
                productName={productName}
                index={index}
                total={ordered.length}
                selected={index === activeIndex}
                onSelect={() => setActiveIndex(index)}
                onPreview={() => setPreviewIndex(index)}
                onClearPreview={() => setPreviewIndex(null)}
                className="w-full"
              />
            ))}
          </div>
        ) : null}

        <div className="relative min-w-0 flex-1">
          <button
            type="button"
            className="group relative block w-full overflow-hidden bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            onClick={() => setZoomOpen(true)}
            aria-label={`Zoom image ${displayIndex + 1} of ${ordered.length}`}
          >
            <span className="relative block aspect-square w-full">
              <Image
                key={display.id}
                src={display.url}
                alt={display.alt ?? productName}
                fill
                priority
                sizes="(min-width: 1280px) 42vw, (min-width: 768px) 48vw, 92vw"
                className="object-cover"
                unoptimized={display.url.startsWith("/uploads/")}
              />
            </span>
          </button>
          <div className="pointer-events-none absolute right-2.5 bottom-2.5 flex flex-col gap-1.5">
            <span className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/90 text-text-primary shadow-sm backdrop-blur-sm">
              <ZoomIn className="size-3.5" strokeWidth={1.5} aria-hidden />
            </span>
            {onWishlist ? (
              <button
                type="button"
                className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/90 text-text-primary shadow-sm backdrop-blur-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                onClick={onWishlist}
                aria-label={wishlisted ? "Remove from saved" : "Save for later"}
                aria-pressed={wishlisted}
              >
                <Heart
                  className={
                    wishlisted
                      ? "size-3.5 fill-text-primary text-text-primary"
                      : "size-3.5"
                  }
                  strokeWidth={1.5}
                  aria-hidden
                />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {hasThumbs ? (
        <div
          className="mt-2 flex gap-1.5 overflow-x-auto md:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Product images"
        >
          {ordered.map((image, index) => (
            <ThumbButton
              key={image.id}
              image={image}
              productName={productName}
              index={index}
              total={ordered.length}
              selected={index === activeIndex}
              onSelect={() => setActiveIndex(index)}
              className="w-14"
            />
          ))}
        </div>
      ) : null}

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent
          className="max-h-[95vh] w-[min(100%,48rem)] max-w-[calc(100%-1rem)] overflow-hidden p-2"
          showCloseButton
        >
          <DialogTitle className="sr-only">
            Zoomed product image — {productName}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Press Escape to close.
          </DialogDescription>
          <div className="relative mx-auto aspect-square w-full max-w-2xl">
            <Image
              src={zoomed.url}
              alt={zoomed.alt ?? productName}
              fill
              sizes="(max-width: 768px) 100vw, 48rem"
              className="object-contain"
              unoptimized={zoomed.url.startsWith("/uploads/")}
              priority
            />
          </div>
          {hasThumbs ? (
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                className="min-h-9 px-2 text-small text-text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                onClick={() =>
                  setActiveIndex(
                    (activeIndex - 1 + ordered.length) % ordered.length,
                  )
                }
              >
                Previous
              </button>
              <p className="text-small text-text-secondary">
                {activeIndex + 1} / {ordered.length}
              </p>
              <button
                type="button"
                className="min-h-9 px-2 text-small text-text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                onClick={() =>
                  setActiveIndex((activeIndex + 1) % ordered.length)
                }
              >
                Next
              </button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
