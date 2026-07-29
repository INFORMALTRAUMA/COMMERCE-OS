"use client";

import { usePathname } from "next/navigation";
import { Fragment } from "react";

/**
 * Checkout form replaces shopping header/nav and locks to one viewport.
 * Confirmation and other checkout sub-routes keep normal scroll.
 */
const CHECKOUT_FORM_PATH = "/checkout";
const CHECKOUT_PREFIXES = ["/checkout"] as const;

export function StorefrontChrome({
  header,
  strip,
  children,
  footer,
  bottomNav,
  plan,
}: {
  header: React.ReactNode;
  strip: React.ReactNode;
  children: React.ReactNode;
  footer: React.ReactNode;
  bottomNav: React.ReactNode;
  plan: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const isCheckout = CHECKOUT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isCheckoutForm =
    pathname === CHECKOUT_FORM_PATH || pathname === `${CHECKOUT_FORM_PATH}/`;

  const surface = (
    <>
      {isCheckout ? null : <Fragment key="header">{header}</Fragment>}
      {isCheckout ? null : <Fragment key="strip">{strip}</Fragment>}
      <main
        key="main"
        className={
          isCheckoutForm
            ? "flex min-h-0 flex-1 flex-col overflow-hidden"
            : "flex flex-1 flex-col"
        }
      >
        {children}
      </main>
    </>
  );

  if (isCheckoutForm) {
    return (
      <div className="fixed inset-0 z-0 flex flex-col overflow-hidden bg-[#F9F9F9]">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {surface}
        </div>
        <Fragment key="plan">{plan}</Fragment>
      </div>
    );
  }

  if (isCheckout) {
    return (
      <div className="min-h-dvh bg-[#F9F9F9]">
        <div className="flex min-h-dvh flex-col">{surface}</div>
        <Fragment key="plan">{plan}</Fragment>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {surface}
      <Fragment key="footer">{footer}</Fragment>
      {bottomNav ? (
        <Fragment key="bottom-nav">{bottomNav}</Fragment>
      ) : null}
      <Fragment key="plan">{plan}</Fragment>
    </div>
  );
}
