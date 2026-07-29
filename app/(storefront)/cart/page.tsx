import type { Metadata } from "next";

import { CartPageView } from "@/features/cart/components";
import { listPublicCategories } from "@/features/catalog/services";
import { createLogger } from "@/lib/logging";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review items in your shopping cart.",
};

const log = createLogger("cart.page");

/**
 * Cart — centered empty prompt, or line items + summary when filled.
 */
export default async function CartPage() {
  const categories = await listPublicCategories().catch((error) => {
    log.warn({ err: error }, "Failed to load cart categories");
    return [];
  });

  const popularCategories = categories
    .filter((category) => category.isActive && category.productCount > 0)
    .sort((a, b) => b.productCount - a.productCount || a.sortOrder - b.sortOrder)
    .slice(0, 5);

  return (
    <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-4 pt-3 pb-8 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-rule pb-2">
        <h1 className="text-lg font-semibold tracking-tight text-text-primary md:text-xl">
          Your cart
        </h1>
        <p className="text-[0.5625rem] tracking-[0.08em] text-text-secondary uppercase">
          Review before checkout
        </p>
      </header>
      <CartPageView categories={popularCategories} />
    </div>
  );
}
