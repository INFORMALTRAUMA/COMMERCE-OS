"use client";

import * as React from "react";

import { ProductCarousel } from "@/features/storefront/components/product-carousel";
import {
  listRecentlyViewed,
  subscribeRecentlyViewed,
  type RecentlyViewedItem,
} from "@/features/storefront/lib/recently-viewed";
import type { ProductListItem } from "@/features/catalog/types";

type RecentlyViewedRailProps = {
  /** Omit a product (e.g. current PDP). */
  excludeProductId?: string;
  className?: string;
};

function toListItem(item: RecentlyViewedItem): ProductListItem {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    priceAmount: item.priceAmount,
    compareAtAmount: item.compareAtAmount ?? null,
    primaryImageUrl: item.primaryImageUrl,
    secondaryImageUrl: null,
    defaultVariantId: item.defaultVariantId,
    status: "ACTIVE",
    updatedAt: new Date(0),
  };
}

/**
 * Client-only recently viewed carousel (localStorage).
 */
export function RecentlyViewedRail({
  excludeProductId,
  className,
}: RecentlyViewedRailProps) {
  const [items, setItems] = React.useState<RecentlyViewedItem[]>([]);

  React.useEffect(() => {
    const refresh = () => setItems(listRecentlyViewed(excludeProductId));
    refresh();
    return subscribeRecentlyViewed(refresh);
  }, [excludeProductId]);

  if (items.length === 0) return null;

  return (
    <div className={className}>
      <ProductCarousel
        label="Recently viewed"
        products={items.map(toListItem)}
      />
    </div>
  );
}
