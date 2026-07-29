import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  InvoicePanel,
  OrderDetail,
  OrderStatusForm,
  OrderTrackingPanel,
  ShipOrderForm,
} from "@/features/orders/components";
import {
  getAdminOrder,
  getAdminOrderTracking,
  getOrderInvoice,
} from "@/features/orders/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

type AdminOrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

/**
 * Admin order detail — status, shipment, tracking, invoice.
 */
export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { orderId } = await params;
  const identity = await requireAuthenticatedIdentity();

  let order;
  try {
    order = await getAdminOrder(identity, orderId);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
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
      invoice = await getOrderInvoice(identity, orderId, { asAdmin: true });
    } catch {
      invoice = null;
    }
  }

  const tracking = await getAdminOrderTracking(identity, orderId);
  const canShip =
    order.status === "PAID" ||
    order.status === "FULFILLING" ||
    order.status === "SHIPPED";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/admin/orders">Back to orders</Link>
        </Button>
      </div>

      <OrderDetail
        order={order}
        invoiceSlot={invoice ? <InvoicePanel invoice={invoice} /> : null}
      />

      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-card-title font-semibold text-text-primary">
          Tracking
        </h2>
        <OrderTrackingPanel tracking={tracking} />
      </section>

      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-card-title font-semibold text-text-primary">
          Create shipment
        </h2>
        <ShipOrderForm orderId={order.id} canShip={canShip} />
      </section>

      <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <h2 className="mb-4 text-card-title font-semibold text-text-primary">
          Status management
        </h2>
        <OrderStatusForm
          orderId={order.id}
          currentStatus={order.status}
          allowedTransitions={order.allowedTransitions}
        />
      </section>
    </main>
  );
}
