"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";
import { useCart } from "@/features/cart/components/cart-provider";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import { useSession } from "@/lib/auth/client";

/**
 * Cart totals + checkout CTA — guests get a soft choice screen first.
 */
export function CartSummary() {
  const { cart, clear, isMutating } = useCart();
  const { data: session } = useSession();
  const totals = cart?.totals;
  const checkoutHref = session?.user ? "/checkout" : "/checkout/continue";

  if (!totals || totals.lineCount === 0) {
    return null;
  }

  return (
    <aside className="space-y-2 border-t border-rule pt-2.5 lg:sticky lg:top-[4.75rem] lg:border-t-0 lg:border-l lg:border-rule lg:pt-0 lg:pl-4">
      <h2 className="text-[0.5625rem] font-medium tracking-[0.1em] text-text-secondary uppercase">
        Summary
      </h2>
      <dl className="space-y-0.5 text-[0.6875rem]">
        <div className="flex justify-between gap-3">
          <dt className="text-text-secondary">Subtotal</dt>
          <dd className="text-text-primary" data-numeric>
            {formatMoneyMinor(totals.subtotalAmount, totals.currency)}
          </dd>
        </div>
        {totals.compareAtSavingsAmount > 0 ? (
          <div className="flex justify-between gap-3">
            <dt className="text-text-secondary">Savings</dt>
            <dd className="text-text-primary" data-numeric>
              −
              {formatMoneyMinor(
                totals.compareAtSavingsAmount,
                totals.currency,
              )}
            </dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-3 border-t border-rule pt-1.5 text-caption">
          <dt className="font-medium text-text-primary">Total</dt>
          <dd className="font-semibold text-text-primary" data-numeric>
            {formatMoneyMinor(totals.totalAmount, totals.currency)}
          </dd>
        </div>
      </dl>
      <div className="flex flex-col gap-1">
        <Button asChild className="h-8 w-full rounded-none text-caption">
          <Link href={checkoutHref}>Checkout</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-7 w-full rounded-none text-[0.6875rem]"
        >
          <Link href="/products">Continue shopping</Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="h-7 w-full text-[0.6875rem]"
          disabled={isMutating}
          onClick={() => void clear()}
        >
          Clear cart
        </Button>
      </div>
      <p className="text-[0.5625rem] leading-snug text-text-secondary">
        Shipping and tax at checkout. No account required.
        {cart?.ownerKind === "guest" ? (
          <>
            {" "}
            Prefer to{" "}
            <Link
              href={`${appConfig.auth.signInUrl}?callbackUrl=${encodeURIComponent("/cart")}`}
              className="underline underline-offset-2 hover:text-text-primary"
            >
              sign in
            </Link>
            ? Optional.
          </>
        ) : null}
      </p>
    </aside>
  );
}
