"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  createNavigationItem,
  deleteNavigationItem,
  publishNavigation,
  reorderNavigationItems,
  updateNavigationItem,
} from "@/features/navigation/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("navigation.actions");

export type NavigationActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<NavigationActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Navigation action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateNavigation() {
  revalidatePath("/admin/navigation");
  revalidatePath("/admin/navigation/preview");
  revalidatePath("/", "layout");
}

export async function createNavItemAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await createNavigationItem(identity, input);
    revalidateNavigation();
    return draft;
  });
}

export async function updateNavItemAction(itemId: string, input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await updateNavigationItem(identity, itemId, input);
    revalidateNavigation();
    return draft;
  });
}

export async function deleteNavItemAction(itemId: string) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await deleteNavigationItem(identity, itemId);
    revalidateNavigation();
    return draft;
  });
}

export async function reorderNavItemsAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await reorderNavigationItems(identity, input);
    revalidateNavigation();
    return draft;
  });
}

export async function publishNavAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await publishNavigation(identity, input);
    revalidateNavigation();
    return draft;
  });
}
