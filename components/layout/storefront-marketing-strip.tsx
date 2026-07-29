"use client";

import { usePathname } from "next/navigation";

/**
 * Marketing strip under the header — hidden on task surfaces where it
 * competes with catalogue / checkout work (feels like a prototype otherwise).
 */
const HIDDEN_PREFIXES = [
  "/products",
  "/categories",
  "/search",
  "/cart",
  "/checkout",
  "/account",
  "/wishlist",
  "/track",
] as const;

export function StorefrontMarketingStrip({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const hide = HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (hide) return null;
  return children;
}
