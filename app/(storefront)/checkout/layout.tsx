import {
  getResolvedBrandTheme,
  resolveBrandIdentity,
} from "@/features/branding/services";
import { CheckoutHeader } from "@/features/checkout/components/checkout-header";

/**
 * Checkout route chrome — replaces storefront shopping header.
 */
export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = await getResolvedBrandTheme();
  const identity = resolveBrandIdentity(theme);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <CheckoutHeader
        brandName={identity.displayName}
        logoUrl={identity.logoUrl}
      />
      {children}
    </div>
  );
}
