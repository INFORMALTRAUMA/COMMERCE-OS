"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  createCustomerAddress,
  deleteCustomerAddress,
  updateCustomerAddress,
  updateCustomerPreferences,
  updateCustomerProfile,
} from "@/features/customers/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("customers.actions");

export type CustomerActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<CustomerActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Customer action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateAccount() {
  revalidatePath("/account");
  revalidatePath("/account/profile");
  revalidatePath("/account/addresses");
  revalidatePath("/account/preferences");
}

export async function updateProfileAction(
  input: unknown,
): Promise<CustomerActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const profile = await updateCustomerProfile(identity, input);
    revalidateAccount();
    return { id: profile.id };
  });
}

export async function createAddressAction(
  input: unknown,
): Promise<CustomerActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const address = await createCustomerAddress(identity, input);
    revalidateAccount();
    revalidatePath("/account/addresses");
    return { id: address.id };
  });
}

export async function updateAddressAction(
  addressId: string,
  input: unknown,
): Promise<CustomerActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const address = await updateCustomerAddress(identity, addressId, input);
    revalidateAccount();
    revalidatePath(`/account/addresses/${addressId}`);
    return { id: address.id };
  });
}

export async function deleteAddressAction(
  addressId: string,
): Promise<CustomerActionResult> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    await deleteCustomerAddress(identity, addressId);
    revalidateAccount();
    return undefined;
  });
}

export async function updatePreferencesAction(
  input: unknown,
): Promise<CustomerActionResult> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    await updateCustomerPreferences(identity, input);
    revalidatePath("/account/preferences");
    revalidatePath("/account");
    return undefined;
  });
}
