import type { Metadata } from "next";

import { CheckoutConfirmation } from "@/features/checkout/components";

type ConfirmationPageProps = {
  params: Promise<{ orderId: string }>;
};

export const metadata: Metadata = {
  title: "Order confirmation",
};

/**
 * Confirmation — full content width (matches checkout), not a narrow column.
 */
export default async function CheckoutConfirmationPage({
  params,
}: ConfirmationPageProps) {
  const { orderId } = await params;

  return (
    <main className="mx-auto flex w-full max-w-(--content-max) flex-1 flex-col px-(--content-pad) pt-1.5 pb-3">
      <CheckoutConfirmation orderId={orderId} />
    </main>
  );
}
