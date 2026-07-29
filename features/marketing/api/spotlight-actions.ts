"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  createSpotlightItem,
  deleteSpotlightItem,
  publishSpotlights,
  reorderSpotlightItems,
  updateSpotlightBoardSettings,
  updateSpotlightItem,
} from "@/features/marketing/services/spotlight.service";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("marketing.spotlight-actions");

export type SpotlightActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<SpotlightActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Spotlight action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateSpotlight() {
  revalidatePath("/admin/marketing/spotlight");
  revalidatePath("/", "layout");
}

export async function createSpotlightAction(input: unknown) {
  const identity = await requireAuthenticatedIdentity();
  const result = await runAction(() => createSpotlightItem(identity, input));
  if (result.success) revalidateSpotlight();
  return result;
}

export async function updateSpotlightAction(input: unknown) {
  const identity = await requireAuthenticatedIdentity();
  const result = await runAction(() => updateSpotlightItem(identity, input));
  if (result.success) revalidateSpotlight();
  return result;
}

export async function deleteSpotlightAction(input: unknown) {
  const identity = await requireAuthenticatedIdentity();
  const result = await runAction(() => deleteSpotlightItem(identity, input));
  if (result.success) revalidateSpotlight();
  return result;
}

export async function reorderSpotlightAction(input: unknown) {
  const identity = await requireAuthenticatedIdentity();
  const result = await runAction(() => reorderSpotlightItems(identity, input));
  if (result.success) revalidateSpotlight();
  return result;
}

export async function updateSpotlightSettingsAction(input: unknown) {
  const identity = await requireAuthenticatedIdentity();
  const result = await runAction(() =>
    updateSpotlightBoardSettings(identity, input),
  );
  if (result.success) revalidateSpotlight();
  return result;
}

export async function publishSpotlightAction() {
  const identity = await requireAuthenticatedIdentity();
  const result = await runAction(() => publishSpotlights(identity));
  if (result.success) revalidateSpotlight();
  return result;
}
