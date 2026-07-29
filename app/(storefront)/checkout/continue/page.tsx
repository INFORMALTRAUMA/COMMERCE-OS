import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CheckoutContinue } from "@/features/identity/components/checkout-continue";
import { getSession } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Continue to checkout",
  description: "Continue as guest, sign in, or create an account.",
};

/**
 * Soft gate before checkout — signed-in shoppers skip straight to checkout.
 */
export default async function CheckoutContinuePage() {
  const session = await getSession();
  if (session?.user) {
    redirect("/checkout");
  }

  return <CheckoutContinue />;
}
