export type SpotlightAudience =
  | "EVERYONE"
  | "FIRST_VISIT"
  | "RETURNING"
  | "HAS_CART"
  | "EMPTY_CART"
  | "WEEKEND"
  | "WEEKDAY";

export type SpotlightItemView = {
  id: string;
  name: string;
  eyebrow: string | null;
  headline: string;
  description: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  iconKey: string | null;
  backgroundTone: string;
  textTone: string;
  audience: SpotlightAudience;
  priority: number;
  sortOrder: number;
  enabled: boolean;
  startsAt: string | null;
  endsAt: string | null;
  showCountdown: boolean;
  updatedAt: string;
};

export type SpotlightBoardDraftView = {
  id: string;
  storeId: string;
  rotationMs: number;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
  items: SpotlightItemView[];
  updatedAt: string;
};

export type PublishedSpotlightsView = {
  rotationMs: number;
  publishedAt: string | null;
  items: SpotlightItemView[];
  isFallback: boolean;
};

/**
 * Facts about the visitor — filled by the client so rules stay data-driven.
 */
export type SpotlightVisitorContext = {
  isFirstVisit: boolean;
  hasCartItems: boolean;
  now: Date;
};
