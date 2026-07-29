import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { DashboardPopularProduct } from "@/features/analytics/types";

type PopularProductsPanelProps = {
  products: DashboardPopularProduct[];
};

export function PopularProductsPanel({ products }: PopularProductsPanelProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-card-title font-semibold text-text-primary">
          Popular products
        </h2>
        <Button asChild variant="outline" size="sm" className="min-h-11">
          <Link href="/admin/products">Catalog</Link>
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-body text-text-secondary">
            Popular products appear after paid sales in the last 30 days.
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {products.map((product, index) => (
            <li
              key={product.productId}
              className="flex items-center gap-3"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-caption font-medium text-text-secondary">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-text-primary">
                  {product.productName}
                </p>
                <p className="text-caption text-text-secondary">
                  {product.unitsSold} sold ·{" "}
                  {formatMoneyMinor(product.revenue, product.currency)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
