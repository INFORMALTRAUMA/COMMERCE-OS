import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  DeleteProductButton,
  ProductForm,
  ProductImageManager,
} from "@/features/catalog/components";
import { listCategories } from "@/features/catalog/services/category.service";
import { getProductById } from "@/features/catalog/services";
import { listMediaForEntity } from "@/features/media/services/media.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

type EditProductPageProps = {
  params: Promise<{ productId: string }>;
};

/**
 * Edit product — form + media gallery.
 */
export default async function EditProductPage({ params }: EditProductPageProps) {
  const { productId } = await params;
  const identity = await requireAuthenticatedIdentity();

  let product;
  try {
    product = await getProductById(identity, productId);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const [categories, media] = await Promise.all([
    listCategories(identity, { pageSize: 100 }),
    listMediaForEntity(identity, {
      entityType: "PRODUCT",
      productId,
    }),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            {product.name}
          </h1>
          <p className="text-body text-text-secondary">/{product.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/products">Back</Link>
          </Button>
          <DeleteProductButton
            productId={product.id}
            productName={product.name}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <ProductForm
          mode="edit"
          product={product}
          categoryOptions={categories.items}
        />
      </div>

      <ProductImageManager productId={product.id} assets={media} />
    </main>
  );
}
