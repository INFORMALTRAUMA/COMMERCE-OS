import type { ProductSpecification } from "@/features/catalog/types";
import { pdpConfig } from "@/config/pdp.config";

type PdpInfoAccordionsProps = {
  specifications: ProductSpecification[];
};

/**
 * Specs accordion — compact 56px rows on the shared PDP grid.
 */
export function PdpInfoAccordions({ specifications }: PdpInfoAccordionsProps) {
  return (
    <section
      aria-label="Product information"
      className="border-t border-rule pt-[3.5rem]"
    >
      {specifications.length > 0 ? (
        <details className="group border-b border-rule">
          <summary className="flex h-[3.5rem] cursor-pointer list-none items-center justify-between gap-3 text-[1rem] font-medium tracking-tight text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
            Specifications
            <span
              className="text-text-secondary transition-transform duration-(--dur-tap) ease-brand group-open:rotate-180"
              aria-hidden
            >
              ⌄
            </span>
          </summary>
          <dl className="divide-y divide-rule border-t border-rule pb-3">
            {specifications.map((spec) => (
              <div
                key={spec.label}
                className="grid grid-cols-[minmax(0,8rem)_1fr] gap-3 py-2"
              >
                <dt className="text-[0.8125rem] text-text-secondary">
                  {spec.label}
                </dt>
                <dd className="text-[1rem] text-text-primary">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}

      {pdpConfig.infoAccordions.map((item) => (
        <details key={item.id} className="group border-b border-rule">
          <summary className="flex h-[3.5rem] cursor-pointer list-none items-center justify-between gap-3 text-[1rem] font-medium tracking-tight text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
            {item.title}
            <span
              className="text-text-secondary transition-transform duration-(--dur-tap) ease-brand group-open:rotate-180"
              aria-hidden
            >
              ⌄
            </span>
          </summary>
          <p className="max-w-2xl border-t border-rule py-3 text-[1rem] leading-relaxed text-text-secondary">
            {item.body}
          </p>
        </details>
      ))}
    </section>
  );
}
