import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { AccountShell } from "@/features/customers/components";
import {
  CancelOrderButton,
  InvoicePanel,
  OrderDetail,
} from "@/features/orders/components";
import { canCustomerCancel } from "@/features/orders/services";
import {
  getCustomerOrder,
  getOrderInvoice,
} from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

type AccountOrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

/**
 * Customer order detail — cancel unpaid + view invoice when paid.
 */
export default async function AccountOrderDetailPage({
  params,
}: AccountOrderDetailPageProps) {
  const { orderId } = await params;
  const identity = await requireAuthenticatedIdentity();

  let order;
  try {
    order = await getCustomerOrder(identity, orderId);
  } catch (error) {
    if (
      error instanceof AppError &&
      (error.statusCode === 404 || error.statusCode === 403)
    ) {
      notFound();
    }
    throw error;
  }

  let invoice = null;
  if (
    order.status !== "PENDING_PAYMENT" &&
    order.status !== "CANCELLED" &&
    order.paymentStatus !== "PENDING" &&
    order.paymentStatus !== "FAILED"
  ) {
    try {
      invoice = await getOrderInvoice(identity, orderId, { asAdmin: false });
    } catch {
      invoice = null;
    }
  }

  return (
    <AccountShell
      currentPath="/account/orders"
      title={order.orderNumber}
      description="Order details, payment status, and invoice."
    >
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/account/orders">Back to orders</Link>
        </Button>
        <Button asChild className="min-h-11">
          <Link href={`/account/orders/${order.id}/tracking`}>Track order</Link>
        </Button>
        {order.status === "PENDING_PAYMENT" ? (
          <Button asChild className="min-h-11">
            <Link href={`/checkout/confirmation/${order.id}`}>Pay now</Link>
          </Button>
        ) : null}
        {canCustomerCancel(order.status) ? (
          <CancelOrderButton orderId={order.id} />
        ) : null}
      </div>

      <OrderDetail
        order={order}
        invoiceSlot={invoice ? <InvoicePanel invoice={invoice} /> : null}
      />
    </AccountShell>
  );
}
