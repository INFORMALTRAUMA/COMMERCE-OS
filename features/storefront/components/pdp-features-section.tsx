import { pdpConfig } from "@/config/pdp.config";

/**
 * Key features — five equal 120px cards on the shared grid.
 */
export function PdpFeaturesSection() {
  return (
    <section
      aria-labelledby="pdp-features-heading"
      className="border-t border-rule pt-[3.5rem]"
    >
      <h2
        id="pdp-features-heading"
        className="mb-4 text-[0.8125rem] font-medium tracking-[0.12em] text-text-secondary uppercase"
      >
        Key features
      </h2>
      <ul className="grid grid-cols-2 divide-x divide-y divide-rule border border-rule sm:grid-cols-3 lg:grid-cols-5 lg:divide-y-0">
        {pdpConfig.features.map((feature) => {
          const Icon = feature.icon;
          return (
            <li
              key={feature.id}
              className="flex h-[7.5rem] flex-col justify-center gap-1.5 p-4"
            >
              <Icon
                className="size-4 shrink-0 text-text-primary"
                strokeWidth={1.25}
                aria-hidden
              />
              <p className="text-[0.875rem] font-medium leading-snug text-text-primary">
                {feature.label}
              </p>
              <p className="text-[0.8125rem] leading-snug text-text-secondary">
                {feature.description}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
