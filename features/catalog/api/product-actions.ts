"use server";

import { revalidatePath } from "next/cache";

import { requireAuthenticatedIdentity } from "@/features/identity/services";
import {
  addProductImage,
  createProduct,
  deleteProduct,
  removeProductImage,
  updateProduct,
} from "@/features/catalog/services/product.service";
import { AppError } from "@/lib/errors";
import { toErrorMessage } from "@/lib/helpers";
import { createLogger } from "@/lib/logging";

const log = createLogger("catalog.actions");

export type ActionResult<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: string };

async function runAction<T>(
  operation: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    if (error instanceof AppError) {
      return { success: false, error: error.message };
    }

    log.error({ err: toErrorMessage(error) }, "Product action failed");
    return { success: false, error: "Something went wrong" };
  }
}

export async function createProductAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const product = await createProduct(identity, input);
    revalidatePath("/admin/products");
    return { id: product.id };
  });
}

export async function updateProductAction(
  productId: string,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const product = await updateProduct(identity, productId, input);
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${productId}`);
    return { id: product.id };
  });
}

export async function deleteProductAction(
  productId: string,
): Promise<ActionResult> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    await deleteProduct(identity, productId);
    revalidatePath("/admin/products");
    return undefined;
  });
}

export async function uploadProductImageAction(
  productId: string,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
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
    const product = await addProductImage(identity, productId, file, alt);
    revalidatePath(`/admin/products/${productId}`);
    return { id: product.id };
  });
}

export async function removeProductImageAction(
  productId: string,
  imageId: string,
): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const identity = await requireAuthenticatedIdentity();
    const product = await removeProductImage(identity, productId, imageId);
    revalidatePath(`/admin/products/${productId}`);
    return { id: product.id };
  });
}
