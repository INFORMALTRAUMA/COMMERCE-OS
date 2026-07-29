import { reviews } from "@/mock-data/reviews";

export type PdpReview = {
  productSlug: string;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  verifiedPurchase: boolean;
};

/**
 * Reviews are fixtures until a Review model exists — UI-only for PDP trust.
 */
export function getReviewsForProduct(slug: string): PdpReview[] {
  return reviews.filter((review) => review.productSlug === slug);
}

export function getAverageRating(slug: string): {
  average: number;
  count: number;
} {
  const list = getReviewsForProduct(slug);
  if (list.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = list.reduce((acc, review) => acc + review.rating, 0);
  return {
    average: Math.round((sum / list.length) * 10) / 10,
    count: list.length,
  };
}
