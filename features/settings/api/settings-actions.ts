"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { updateStoreSettings } from "@/features/settings/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("settings.actions");

export type SettingsActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<SettingsActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Settings action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateSettings() {
  revalidatePath("/admin/settings");
  revalidatePath("/admin/settings/store");
  revalidatePath("/", "layout");
  revalidatePath("/checkout");
}

export async function updateStoreSettingsAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const settings = await updateStoreSettings(identity, input);
    revalidateSettings();
    return settings;
  });
}
