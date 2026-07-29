import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { AccountShell } from "@/features/customers/components";
import {
  OrderTrackingPanel,
  OrderTrackingSkeleton,
} from "@/features/orders/components";
import { getCustomerOrderTracking } from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";
import type { OrderTrackingView } from "@/features/orders/types";

type AccountOrderTrackingPageProps = {
  params: Promise<{ orderId: string }>;
};

async function loadTracking(orderId: string): Promise<OrderTrackingView> {
  const identity = await requireAuthenticatedIdentity();
  try {
    return await getCustomerOrderTracking(identity, orderId);
  } catch (error) {
    if (
      error instanceof AppError &&
      (error.statusCode === 404 || error.statusCode === 403)
    ) {
      notFound();
    }
    throw error;
  }
}

async function TrackingContent({ orderId }: { orderId: string }) {
  const tracking = await loadTracking(orderId);
  return <OrderTrackingPanel tracking={tracking} />;
}

/**
 * Authenticated customer tracking page.
 */
export default async function AccountOrderTrackingPage({
  params,
}: AccountOrderTrackingPageProps) {
  const { orderId } = await params;

  return (
    <AccountShell
      currentPath="/account/orders"
      title="Order tracking"
      description="Live status, shipment updates, and delivery estimates."
    >
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" className="min-h-11">
          <Link href={`/account/orders/${orderId}`}>Order details</Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/account/orders">All orders</Link>
        </Button>
      </div>

      <Suspense fallback={<OrderTrackingSkeleton />}>
        <TrackingContent orderId={orderId} />
      </Suspense>
    </AccountShell>
  );
}
