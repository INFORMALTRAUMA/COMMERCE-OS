import { ProductCard } from "@/features/storefront/components/product-card";
import type { ProductListItem } from "@/features/catalog/types";

type RelatedProductsProps = {
  products: ProductListItem[];
  /** Department name for the rule label, when known. */
  departmentName?: string | null;
};

/**
 * Related merchandise — dense full-chrome catalogue strip.
 */
export function RelatedProducts({
  products,
  departmentName,
}: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  const label = departmentName
    ? `More in ${departmentName}`
    : "More to explore";

  return (
    <section
      aria-labelledby="related-products-heading"
      className="border-t border-rule pt-2.5"
    >
      <h2
        id="related-products-heading"
        className="mb-2 text-[0.625rem] font-medium tracking-[0.08em] text-text-secondary uppercase"
      >
        {label}
      </h2>
      <ul className="grid grid-cols-4 gap-x-1.5 gap-y-2 sm:grid-cols-6 md:grid-cols-8 xl:grid-cols-10">
        {products.map((product, index) => (
          <li key={product.id} className="min-w-0">
            <ProductCard
              product={product}
              priority={index < 4}
              compact
              sizes="(min-width: 1280px) 9vw, (min-width: 768px) 11vw, 22vw"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
