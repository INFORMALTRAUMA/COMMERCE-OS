import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CheckoutForm } from "@/features/checkout/components";
import { getSession } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Enter shipping details and place your order.",
};

type CheckoutPageProps = {
  searchParams: Promise<{ as?: string }>;
};

/**
 * Checkout — one locked viewport, full-width form.
 */
export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const session = await getSession();
  const params = await searchParams;
  const asGuest = params.as === "guest";

  if (!session?.user && !asGuest) {
    redirect("/checkout/continue");
  }

  return (
    <div className="mx-auto flex min-h-0 w-full flex-1 flex-col overflow-hidden px-4 pt-2 pb-2 lg:px-6">
      <CheckoutForm />
    </div>
  );
}
