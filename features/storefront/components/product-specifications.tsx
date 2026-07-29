"use client";

import type { ProductSpecification } from "@/features/catalog/types";

type ProductSpecificationsProps = {
  specifications: ProductSpecification[];
};

/**
 * Specs as a disclosure — must not outweigh the buy decision.
 */
export function ProductSpecifications({
  specifications,
}: ProductSpecificationsProps) {
  if (specifications.length === 0) {
    return null;
  }

  return (
    <details className="group border-t border-rule">
      <summary className="flex min-h-7 cursor-pointer list-none items-center justify-between gap-3 py-1.5 text-[0.625rem] font-medium tracking-[0.08em] text-text-secondary uppercase focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        Specifications
        <span
          className="text-small text-text-secondary transition-transform duration-(--dur-tap) ease-brand group-open:rotate-180"
          aria-hidden
        >
          ⌄
        </span>
      </summary>
      <dl className="divide-y divide-rule border-t border-rule">
        {specifications.map((spec) => (
          <div
            key={spec.label}
            className="grid grid-cols-[minmax(0,6.5rem)_1fr] gap-2 py-1.5"
          >
            <dt className="text-small text-text-secondary">{spec.label}</dt>
            <dd className="text-small text-text-primary">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
