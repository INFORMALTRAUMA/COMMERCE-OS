"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  createHomepageSection,
  deleteHomepageSection,
  publishHomepage,
  reorderHomepageSections,
  updateHomepageSection,
} from "@/features/marketing/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("marketing.actions");

export type MarketingActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<MarketingActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }
    log.error({ err: toErrorMessage(error) }, "Marketing action failed");
    return { success: false, error: "Something went wrong" };
  }
}

function revalidateMarketing() {
  revalidatePath("/admin/marketing");
  revalidatePath("/admin/marketing/preview");
  revalidatePath("/");
}

export async function createSectionAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await createHomepageSection(identity, input);
    revalidateMarketing();
    return draft;
  });
}

export async function updateSectionAction(sectionId: string, input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await updateHomepageSection(identity, sectionId, input);
    revalidateMarketing();
    return draft;
  });
}

export async function deleteSectionAction(sectionId: string) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await deleteHomepageSection(identity, sectionId);
    revalidateMarketing();
    return draft;
  });
}

export async function reorderSectionsAction(input: unknown) {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await reorderHomepageSections(identity, input);
    revalidateMarketing();
    return draft;
  });
}

export async function publishHomepageAction() {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const draft = await publishHomepage(identity);
    revalidateMarketing();
    return draft;
  });
}
