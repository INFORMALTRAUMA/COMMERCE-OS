"use server";

import { revalidatePath } from "next/cache";

import {
  adjustStock,
  setStock,
  updateInventorySettings,
} from "@/features/inventory/services/inventory.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("inventory.actions");

export type InventoryActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<InventoryActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Inventory action failed");
    return { success: false, error: "Something went wrong" };
  }
}

export async function adjustStockAction(
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const item = await adjustStock(identity, inventoryItemId, input);
    revalidatePath("/admin/inventory");
    revalidatePath(`/admin/inventory/${inventoryItemId}`);
    return { id: item.id };
  });
}

export async function setStockAction(
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const item = await setStock(identity, inventoryItemId, input);
    revalidatePath("/admin/inventory");
    revalidatePath(`/admin/inventory/${inventoryItemId}`);
    return { id: item.id };
  });
}

export async function updateInventorySettingsAction(
  inventoryItemId: string,
  input: unknown,
): Promise<InventoryActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const item = await updateInventorySettings(identity, inventoryItemId, input);
    revalidatePath("/admin/inventory");
    revalidatePath(`/admin/inventory/${inventoryItemId}`);
    return { id: item.id };
  });
}
