import { StorefrontShell } from "@/components/layout/storefront-shell";

/**
 * Storefront route group layout — application shell only.
 */
export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
