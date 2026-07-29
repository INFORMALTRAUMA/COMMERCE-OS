import Link from "next/link";

import { Zone } from "@/components/editorial";
import type { NavigationItemView } from "@/features/navigation/types";

/**
 * Storefront footer — compact chrome, not a tall marketing band.
 */
type StorefrontFooterProps = {
  items: NavigationItemView[];
  brandName: string;
  /** Merchant-authored positioning line (brand theme tagline). */
  tagline: string | null;
};

export function StorefrontFooter({
  items,
  brandName,
  tagline,
}: StorefrontFooterProps) {
  const groups = items.filter((item) => item.children.length > 0);
  const loose = items.filter((item) => item.children.length === 0);

  return (
    <footer
      // Clearance for the fixed bottom nav: without it the last links here sit
      // underneath it and cannot be tapped.
      className="border-rule bg-background border-t pb-(--bottom-nav-clearance) md:pb-0"
    >
      <div className="mx-auto w-full max-w-(--content-max) px-(--content-pad) pt-3 pb-0 md:pt-3.5">
        <div className="grid gap-3 md:grid-cols-12 md:gap-x-6 md:gap-y-0">
          <div className="md:col-span-5 lg:col-span-4">
            <p className="font-display text-[1.05rem] font-semibold tracking-tight text-text-primary md:text-card-title">
              {brandName}
            </p>
            {tagline ? (
              <p className="mt-0.5 max-w-xs text-[0.75rem] leading-snug text-text-secondary">
                {tagline}
              </p>
            ) : null}
          </div>

          <div className="md:col-span-7 md:col-start-6 lg:col-span-5 lg:col-start-8">
            <div className="grid grid-cols-2 gap-x-5 gap-y-2 lg:grid-cols-3">
              {groups.map((group) => (
                <FooterGroup
                  key={group.id}
                  heading={group.label}
                  items={group.children}
                />
              ))}
              {loose.length > 0 ? (
                <FooterGroup heading={null} items={loose} />
              ) : null}
            </div>
          </div>
        </div>

        <div className="border-rule mt-3 border-t pt-2 pb-2.5 md:mt-3.5 md:pb-3">
          <p className="text-small text-text-secondary">
            © {new Date().getFullYear()} {brandName}
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterGroup({
  heading,
  items,
}: {
  heading: string | null;
  items: NavigationItemView[];
}) {
  return (
    <Zone.Group as="nav" className="gap-1.5" aria-label={heading ?? undefined}>
      {heading ? (
        <p className="text-[0.75rem] font-semibold text-text-primary">
          {heading}
        </p>
      ) : null}
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              target={item.openInNewTab ? "_blank" : undefined}
              rel={item.openInNewTab ? "noopener noreferrer" : undefined}
              className="text-[0.75rem] leading-snug text-text-secondary ease-brand hover:text-text-primary focus-visible:ring-ring underline-offset-4 transition-colors duration-(--dur-tap) hover:underline focus-visible:ring-2 focus-visible:outline-none"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </Zone.Group>
  );
}
