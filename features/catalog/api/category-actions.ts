"use server";

import { revalidatePath } from "next/cache";

import {
  createCategory,
  deleteCategory,
  removeCategoryImage,
  reorderCategories,
  setCategoryImage,
  updateCategory,
} from "@/features/catalog/services/category.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("catalog.category.actions");

export type CategoryActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<CategoryActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }

    log.error({ err: toErrorMessage(error) }, "Category action failed");
    return { success: false, error: "Something went wrong" };
  }
}

export async function createCategoryAction(
  input: unknown,
): Promise<CategoryActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const category = await createCategory(identity, input);
    revalidatePath("/admin/categories");
    return { id: category.id };
  });
}

export async function updateCategoryAction(
  categoryId: string,
  input: unknown,
): Promise<CategoryActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const category = await updateCategory(identity, categoryId, input);
    revalidatePath("/admin/categories");
    revalidatePath(`/admin/categories/${categoryId}`);
    return { id: category.id };
  });
}

export async function deleteCategoryAction(
  categoryId: string,
): Promise<CategoryActionResult> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    await deleteCategory(identity, categoryId);
    revalidatePath("/admin/categories");
    return undefined;
  });
}

export async function reorderCategoriesAction(
  input: unknown,
): Promise<CategoryActionResult> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    await reorderCategories(identity, input);
    revalidatePath("/admin/categories");
    return undefined;
  });
}

export async function uploadCategoryImageAction(
  categoryId: string,
  formData: FormData,
): Promise<CategoryActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      throw new AppError("Choose an image to upload", {
        code: "VALIDATION_ERROR",
        statusCode: 422,
      });
    }

    const alt = String(formData.get("alt") ?? "");
    const category = await setCategoryImage(identity, categoryId, file, alt);
    revalidatePath(`/admin/categories/${categoryId}`);
    revalidatePath("/admin/categories");
    return { id: category.id };
  });
}

export async function removeCategoryImageAction(
  categoryId: string,
): Promise<CategoryActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const category = await removeCategoryImage(identity, categoryId);
    revalidatePath(`/admin/categories/${categoryId}`);
    revalidatePath("/admin/categories");
    return { id: category.id };
  });
}
