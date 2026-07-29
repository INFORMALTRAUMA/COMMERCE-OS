import {
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";

const REASONS: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Free Delivery",
    description: "Complimentary shipping on qualifying orders.",
    icon: Truck,
  },
  {
    title: "Easy Returns",
    description: "Thoughtful returns within the stated window.",
    icon: RefreshCw,
  },
  {
    title: "Secure Checkout",
    description: "Encrypted payments and protected sessions.",
    icon: ShieldCheck,
  },
  {
    title: "Premium Packaging",
    description: "Arrives ready to open, gift, or keep.",
    icon: Package,
  },
];

/**
 * Minimal trust row beneath the catalogue — icon cards, no clutter.
 */
export function WhyShopWithUs() {
  return (
    <section
      aria-labelledby="why-shop-heading"
      className="border-t border-rule"
    >
      <div className="mx-auto w-full max-w-(--content-max) px-6 py-14 md:py-16 xl:px-8">
        <div className="mb-8 max-w-md space-y-2">
          <p className="text-[0.625rem] font-medium tracking-[0.14em] text-text-secondary uppercase">
            The experience
          </p>
          <h2
            id="why-shop-heading"
            className="text-[clamp(1.25rem,2.2vw,1.625rem)] font-semibold tracking-[-0.03em] text-text-primary"
          >
            Why shop with us
          </h2>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {REASONS.map(({ title, description, icon: Icon }) => (
            <li
              key={title}
              className="rounded-2xl border border-border/80 bg-surface px-4 py-5 transition-[border-color,background-color] duration-300 ease-brand hover:border-border hover:bg-surface-muted/40"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-xl border border-border/70 bg-background text-text-primary">
                <Icon className="size-4" strokeWidth={1.5} aria-hidden />
              </span>
              <p className="mt-4 text-[0.875rem] font-medium tracking-tight text-text-primary">
                {title}
              </p>
              <p className="mt-1 text-[0.75rem] leading-snug text-text-secondary">
                {description}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
