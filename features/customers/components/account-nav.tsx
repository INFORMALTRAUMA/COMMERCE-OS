"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { signOut } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

/**
 * Dense account destinations — hairline list, not padded pills.
 */
const links = [
  { href: "/account", label: "Overview", exact: true },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/preferences", label: "Preferences" },
  { href: "/account/security", label: "Security" },
] as const;

type AccountNavProps = {
  currentPath: string;
};

export function AccountNav({ currentPath }: AccountNavProps) {
  const router = useRouter();

  return (
    <nav
      aria-label="Account"
      className="flex gap-1 overflow-x-auto md:flex-col md:gap-0 md:overflow-visible md:divide-y md:divide-rule md:border-t md:border-b md:border-rule"
    >
      {links.map((link) => {
        const exact = "exact" in link && link.exact;
        const active = exact
          ? currentPath === link.href
          : currentPath === link.href ||
            currentPath.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            data-active={active || undefined}
            className={cn(
              "inline-flex shrink-0 items-center px-2.5 py-1.5 text-[0.8125rem] transition-colors duration-(--dur-tap) ease-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-9 md:px-0 md:py-2",
              active
                ? "font-medium text-text-primary md:bg-transparent"
                : "font-normal text-text-secondary hover:text-text-primary",
            )}
          >
            {link.label}
          </Link>
        );
      })}
      <button
        type="button"
        className="inline-flex shrink-0 items-center px-2.5 py-1.5 text-left text-[0.8125rem] text-text-secondary transition-colors duration-(--dur-tap) ease-brand hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-9 md:px-0 md:py-2"
        onClick={() => {
          void signOut({
            fetchOptions: {
              onSuccess: () => {
                router.push("/");
                router.refresh();
              },
            },
          });
        }}
      >
        Sign out
      </button>
    </nav>
  );
}
