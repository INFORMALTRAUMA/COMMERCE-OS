"use client";

import { toast } from "sonner";

type NotifyAddedToCartOptions = {
  description?: string;
  /** Prefer soft navigation from the caller (e.g. router.push). */
  onGoToCart?: () => void;
};

/**
 * Success prompt after add-to-cart — includes a Go to cart action.
 */
export function notifyAddedToCart(options?: NotifyAddedToCartOptions) {
  toast.success("Added to bag", {
    description: options?.description,
    duration: 6_000,
    action: {
      label: "Go to cart",
      onClick: () => {
        if (options?.onGoToCart) {
          options.onGoToCart();
          return;
        }
        window.location.assign("/cart");
      },
    },
  });
}
