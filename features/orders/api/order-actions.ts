"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  cancelOrder,
  shipOrder,
  updateOrderStatus,
} from "@/features/orders/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("orders.actions");

export type OrderActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<OrderActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Order action failed");
    return { success: false, error: "Something went wrong" };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  input: unknown,
): Promise<OrderActionResult<{ id: string; status: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const order = await updateOrderStatus(identity, orderId, input);
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${orderId}`);
    revalidatePath(`/account/orders/${orderId}/tracking`);
    revalidatePath("/track");
    return { id: order.id, status: order.status };
  });
}

export async function shipOrderAction(
  orderId: string,
  input: unknown,
): Promise<OrderActionResult<{ id: string; status: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const result = await shipOrder(identity, orderId, input);
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${orderId}`);
    revalidatePath(`/account/orders/${orderId}/tracking`);
    revalidatePath("/track");
    return { id: result.order.id, status: result.order.status };
  });
}

export async function cancelAdminOrderAction(
  orderId: string,
  input: unknown = {},
): Promise<OrderActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const order = await cancelOrder(identity, orderId, input, { asAdmin: true });
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${orderId}`);
    return { id: order.id };
  });
}

export async function cancelCustomerOrderAction(
  orderId: string,
  input: unknown = {},
): Promise<OrderActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const order = await cancelOrder(identity, orderId, input, {
      asAdmin: false,
    });
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${orderId}`);
    return { id: order.id };
  });
}
