"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { updateBrandTheme } from "@/features/branding/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("branding.actions");

export type BrandingActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<BrandingActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Branding action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateBranding() {
  revalidatePath("/admin/settings/branding");
  revalidatePath("/admin/settings/branding/preview");
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

export async function updateBrandThemeAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const theme = await updateBrandTheme(identity, input);
    revalidateBranding();
    return theme;
  });
}
