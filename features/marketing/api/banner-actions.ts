"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  createBanner,
  deleteBanner,
  publishBanners,
  reorderBanners,
  updateBanner,
} from "@/features/marketing/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("marketing.banner-actions");

export type BannerActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<BannerActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Banner action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateBanners() {
  revalidatePath("/admin/marketing/banners");
  revalidatePath("/admin/marketing/banners/preview");
  revalidatePath("/admin/marketing");
  revalidatePath("/");
}

export async function createBannerAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await createBanner(identity, input);
    revalidateBanners();
    return draft;
  });
}

export async function updateBannerAction(bannerId: string, input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await updateBanner(identity, bannerId, input);
    revalidateBanners();
    return draft;
  });
}

export async function deleteBannerAction(bannerId: string) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await deleteBanner(identity, bannerId);
    revalidateBanners();
    return draft;
  });
}

export async function reorderBannersAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await reorderBanners(identity, input);
    revalidateBanners();
    return draft;
  });
}

export async function publishBannersAction() {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await publishBanners(identity);
    revalidateBanners();
    return draft;
  });
}
