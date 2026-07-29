import Link from "next/link";

import { Button } from "@/components/ui/button";

type ProductEmptyStateProps = {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
};

/**
 * Empty is a fork in the road, not a dead end — so this always offers a way on.
 * A dashed box would draw attention to the absence; space and a rule state it
 * once and move the shopper along.
 */
export function ProductEmptyState({
  title = "No products found",
  description = "Try a different search or browse all products.",
  actionHref = "/products",
  actionLabel = "Browse products",
}: ProductEmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 border-t border-rule py-12">
      <h2 className="font-display text-section-title font-semibold text-text-primary">
        {title}
      </h2>
      <p className="max-w-md text-body text-text-secondary">{description}</p>
      <Button asChild>
        <Link href={actionHref}>{actionLabel}</Link>
      </Button>
    </div>
  );
}
