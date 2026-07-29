import { enqueueNotification } from "@/features/notifications/services/dispatch.service";
import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("notifications.order");

type OrderNotifyInput = {
  storeId: string;
  orderId: string;
  orderNumber: string;
  email: string;
  phone?: string | null;
  userId?: string | null;
  event: "placed" | "paid" | "shipped" | "completed" | "cancelled";
  trackingUrl?: string | null;
};

const CUSTOMER_COPY: Record<
  OrderNotifyInput["event"],
  {
    type:
      | "ORDER_PLACED"
      | "ORDER_PAID"
      | "ORDER_SHIPPED"
      | "ORDER_COMPLETED"
      | "ORDER_CANCELLED";
    title: string;
    body: (orderNumber: string) => string;
  }
> = {
  placed: {
    type: "ORDER_PLACED",
    title: "We received your order",
    body: (n) =>
      `Order ${n} is confirmed. We’ll email you when payment is complete.`,
  },
  paid: {
    type: "ORDER_PAID",
    title: "Payment received",
    body: (n) =>
      `Thanks — payment for order ${n} was successful. We’re getting it ready.`,
  },
  shipped: {
    type: "ORDER_SHIPPED",
    title: "Your order is on the way",
    body: (n) =>
      `Order ${n} has shipped. Track progress from your account or tracking page.`,
  },
  completed: {
    type: "ORDER_COMPLETED",
    title: "Order delivered",
    body: (n) => `Order ${n} is complete. Thanks for shopping with us.`,
  },
  cancelled: {
    type: "ORDER_CANCELLED",
    title: "Order cancelled",
    body: (n) =>
      `Order ${n} was cancelled. Contact support if you have questions.`,
  },
};

/**
 * Customer + admin order notifications (channel resolution is preference-driven).
 */
export async function notifyOrderEvent(input: OrderNotifyInput): Promise<void> {
  const copy = CUSTOMER_COPY[input.event];

  enqueueNotification({
    storeId: input.storeId,
    audience: "CUSTOMER",
    category: "ORDER",
    type: copy.type,
    title: copy.title,
    body: copy.body(input.orderNumber),
    href: input.userId ? `/account/orders/${input.orderId}` : "/track",
    userId: input.userId,
    email: input.email,
    phone: input.phone,
    metadata: {
      orderId: input.orderId,
      orderNumber: input.orderNumber,
      event: input.event,
      ...(input.trackingUrl ? { trackingUrl: input.trackingUrl } : {}),
    },
  });

  if (input.event === "placed" || input.event === "paid") {
    await notifyAdminsForOrder({
      storeId: input.storeId,
      orderId: input.orderId,
      orderNumber: input.orderNumber,
      event: input.event,
      href: `/admin/orders/${input.orderId}`,
    });
  }

  log.info(
    { orderId: input.orderId, event: input.event },
    "Order notification triggered",
  );
}

async function notifyAdminsForOrder(input: {
  storeId: string;
  orderId: string;
  orderNumber: string;
  event: "placed" | "paid";
  href: string;
}): Promise<void> {
  const prisma = getPrisma();
  const settings = await prisma.storeSettings.findUnique({
    where: { storeId: input.storeId },
    select: { orderNotifyEmail: true },
  });

  const staff = await prisma.storeMembership.findMany({
    where: {
      storeId: input.storeId,
      role: { in: ["OWNER", "MANAGER"] },
    },
    include: {
      user: { select: { id: true, email: true } },
    },
  });

  const title =
    input.event === "placed"
      ? `New order ${input.orderNumber}`
      : `Order ${input.orderNumber} paid`;
  const body =
    input.event === "placed"
      ? "A customer placed a new order. Review it in Orders."
      : "Payment was captured. Ready to fulfill.";

  for (const member of staff) {
    enqueueNotification({
      storeId: input.storeId,
      audience: "ADMIN",
      category: "ADMIN",
      type: input.event === "placed" ? "ADMIN_NEW_ORDER" : "ADMIN_ORDER_PAID",
      title,
      body,
      href: input.href,
      userId: member.user.id,
      email: member.user.email,
      metadata: { orderId: input.orderId, orderNumber: input.orderNumber },
    });
  }

  if (settings?.orderNotifyEmail) {
    enqueueNotification({
      storeId: input.storeId,
      audience: "ADMIN",
      category: "ADMIN",
      type: input.event === "placed" ? "ADMIN_NEW_ORDER" : "ADMIN_ORDER_PAID",
      title,
      body,
      href: input.href,
      email: settings.orderNotifyEmail,
      channels: ["email"],
      metadata: { orderId: input.orderId, orderNumber: input.orderNumber },
    });
  }
}
