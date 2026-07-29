import type { ReactNode } from "react";
import { Lock, MapPin, Package, Settings } from "lucide-react";
import Link from "next/link";

import { IdentityHeader } from "@/features/customers/components/identity-header";
import { getAccountSummary } from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { cn } from "@/lib/utils";

type AccountShellProps = {
  currentPath: string;
  /** Page title for the content column. Overview may omit it. */
  title?: string;
  description?: string;
  children: ReactNode;
};

const accountDestinations = [
  {
    href: "/account/orders",
    label: "Orders",
    meta: "Purchases",
    icon: Package,
    exact: false,
  },
  {
    href: "/account/addresses",
    label: "Addresses",
    meta: "Saved delivery",
    icon: MapPin,
    exact: false,
  },
  {
    href: "/account/preferences",
    label: "Preferences",
    meta: "Contact defaults",
    icon: Settings,
    exact: false,
  },
  {
    href: "/account/security",
    label: "Security",
    meta: "Password",
    icon: Lock,
    exact: false,
  },
] as const;

/**
 * Account shell — dense shopping-account workspace.
 */
export async function AccountShell({
  currentPath,
  title,
  description,
  children,
}: AccountShellProps) {
  const identity = await requireAuthenticatedIdentity();
  const summary = await getAccountSummary(identity);

  return (
    <div className="mx-auto flex w-full max-w-(--content-max) flex-1 flex-col px-(--content-pad) pt-3 pb-6">
      <header className="flex flex-col gap-2.5 border-b border-rule pb-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <IdentityHeader profile={summary.profile} />
          <Link
            href="/account"
            className="text-[0.6875rem] font-medium text-text-secondary underline-offset-4 transition-colors duration-(--dur-tap) ease-brand hover:text-text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Account overview
          </Link>
        </div>

        <dl className="grid gap-1.5 sm:grid-cols-3">
          <Metric label="Orders" value={summary.recentOrderCount} />
          <Metric label="Shipping" value={summary.activeOrder ? 1 : 0} />
          <Metric label="Addresses" value={summary.addressCount} />
        </dl>
      </header>

      <nav
        aria-label="Account"
        className="mt-2.5 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {accountDestinations.map((item) => {
          const active =
            currentPath === item.href || currentPath.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex min-h-12 items-center gap-2 rounded-md border bg-background px-2.5 py-2 transition-colors duration-(--dur-tap) ease-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                active
                  ? "border-text-primary"
                  : "border-rule hover:border-text-primary",
              )}
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-muted text-text-primary">
                <Icon className="size-3.5" strokeWidth={1.5} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold tracking-tight text-text-primary">
                  {item.label}
                </span>
                <span className="block truncate text-[0.625rem] text-text-secondary">
                  {item.meta}
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex min-w-0 flex-col gap-3">
        {title ? (
          <header className="flex flex-wrap items-end justify-between gap-x-3 gap-y-0.5 border-b border-rule pb-2">
            <div>
              <p className="text-[0.5625rem] font-medium tracking-[0.08em] text-text-secondary uppercase">
                Account
              </p>
              <h1 className="mt-0.5 text-base font-semibold tracking-tight text-text-primary">
                {title}
              </h1>
            </div>
            {description ? (
              <p className="max-w-md text-right text-[0.6875rem] leading-snug text-text-secondary max-sm:text-left">
                {description}
              </p>
            ) : null}
          </header>
        ) : null}
        {children}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-md border border-rule bg-surface px-2.5 py-1.5">
      <dt className="text-[0.5625rem] font-medium tracking-[0.06em] text-text-secondary uppercase">
        {label}
      </dt>
      <dd
        className="mt-0.5 text-xs font-semibold text-text-primary"
        data-numeric
      >
        {value}
      </dd>
    </div>
  );
}
