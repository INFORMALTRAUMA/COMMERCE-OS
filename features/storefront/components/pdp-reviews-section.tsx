import Image from "next/image";
import { Star, ThumbsUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PdpReview } from "@/features/storefront/lib/pdp-reviews";

type PdpReviewsSectionProps = {
  reviews: PdpReview[];
  average: number;
  count: number;
  productImageUrl?: string | null;
  productName?: string;
};

function Stars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={
            index < rating
              ? "size-3.5 fill-text-primary text-text-primary"
              : "size-3.5 text-border"
          }
          strokeWidth={1.25}
          aria-hidden
        />
      ))}
    </div>
  );
}

function formatReviewDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Reviews — summary card + equal-height review cards.
 */
export function PdpReviewsSection({
  reviews,
  average,
  count,
  productImageUrl = null,
  productName = "Product",
}: PdpReviewsSectionProps) {
  if (count === 0) return null;

  const visible = reviews.slice(0, 3);

  return (
    <section
      aria-labelledby="pdp-reviews-heading"
      className="border-t border-rule pt-8"
    >
      <h2
        id="pdp-reviews-heading"
        className="mb-5 font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-text-primary"
      >
        Customer reviews
      </h2>

      <div className="grid gap-4 lg:grid-cols-[minmax(14rem,0.9fr)_minmax(0,3.1fr)]">
        <div className="flex min-h-[14rem] flex-col justify-between border border-rule p-4">
          <div className="flex flex-col gap-2">
            <p
              className="font-display text-[2.5rem] font-semibold tracking-tight text-text-primary"
              data-numeric
            >
              {average.toFixed(1)}
            </p>
            <Stars rating={Math.round(average)} />
            <p className="text-[0.8125rem] text-text-secondary" data-numeric>
              Based on {count} {count === 1 ? "review" : "reviews"}
            </p>
          </div>
          <Button type="button" className="mt-6 h-10 w-full rounded-sm text-[0.8125rem]">
            Write a review
          </Button>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((review) => {
            const dateLabel = formatReviewDate(review.createdAt);
            return (
              <li
                key={`${review.authorName}-${review.createdAt}`}
                className="flex min-h-[14rem] flex-col border border-rule p-4"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Stars rating={review.rating} />
                  {review.verifiedPurchase ? (
                    <span className="text-[0.6875rem] font-medium tracking-[0.08em] text-text-secondary uppercase">
                      Verified purchase
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 text-[1rem] font-medium text-text-primary">
                  {review.title}
                </p>
                <p className="mt-2 flex-1 text-[0.875rem] leading-relaxed text-pretty text-text-secondary">
                  {review.body}
                </p>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[0.8125rem] text-text-secondary">
                      {review.authorName}
                      {dateLabel ? (
                        <>
                          <span aria-hidden> · </span>
                          <time dateTime={review.createdAt}>{dateLabel}</time>
                        </>
                      ) : null}
                    </p>
                    <button
                      type="button"
                      className="mt-2 inline-flex items-center gap-1.5 text-[0.8125rem] text-text-secondary hover:text-text-primary"
                    >
                      <ThumbsUp className="size-3.5" strokeWidth={1.5} aria-hidden />
                      Helpful
                    </button>
                  </div>
                  {productImageUrl ? (
                    <span className="relative size-10 shrink-0 overflow-hidden bg-surface-muted">
                      <Image
                        src={productImageUrl}
                        alt={productName}
                        fill
                        sizes="40px"
                        className="object-cover"
                        unoptimized={productImageUrl.startsWith("/uploads/")}
                      />
                    </span>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
