import { RotateCcw, ShieldCheck, Truck } from "lucide-react";

const BADGES = [
  {
    title: "Free delivery",
    description: "On orders ₹1499+",
    icon: Truck,
  },
  {
    title: "Easy returns",
    description: "14-day window",
    icon: RotateCcw,
  },
  {
    title: "Secure checkout",
    description: "Encrypted payments",
    icon: ShieldCheck,
  },
] as const;

/**
 * Trust strip under PDP CTAs — three equal columns.
 */
export function PdpTrustBadges() {
  return (
    <ul className="grid grid-cols-3 gap-2 border-t border-rule pt-4 md:gap-3">
      {BADGES.map(({ title, description, icon: Icon }) => (
        <li key={title} className="flex min-w-0 flex-col gap-1">
          <Icon
            className="size-3.5 text-text-primary md:size-4"
            strokeWidth={1.25}
            aria-hidden
          />
          <p className="text-[0.75rem] font-medium tracking-tight text-text-primary md:text-[0.8125rem]">
            {title}
          </p>
          <p className="text-[0.6875rem] leading-snug text-text-secondary md:text-[0.8125rem]">
            {description}
          </p>
        </li>
      ))}
    </ul>
  );
}
