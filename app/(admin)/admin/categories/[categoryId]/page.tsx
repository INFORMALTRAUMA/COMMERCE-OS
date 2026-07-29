import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  CategoryForm,
  CategoryImageManager,
  DeleteCategoryButton,
} from "@/features/catalog/components";
import {
  getCategoryById,
  listCategories,
} from "@/features/catalog/services/category.service";
import { listMediaForEntity } from "@/features/media/services/media.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

type EditCategoryPageProps = {
  params: Promise<{ categoryId: string }>;
};

/**
 * Edit category — form + media + soft delete.
 */
export default async function EditCategoryPage({
  params,
}: EditCategoryPageProps) {
  const { categoryId } = await params;
  const identity = await requireAuthenticatedIdentity();

  let category;
  try {
    category = await getCategoryById(identity, categoryId);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const [parents, media] = await Promise.all([
    listCategories(identity, { pageSize: 100 }),
    listMediaForEntity(identity, {
      entityType: "CATEGORY",
      categoryId,
    }),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            {category.name}
          </h1>
          <p className="text-body text-text-secondary">/{category.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/categories">Back</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={`/admin/categories/new?parentId=${category.id}`}>
              Add child
            </Link>
          </Button>
          <DeleteCategoryButton
            categoryId={category.id}
            categoryName={category.name}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
        <CategoryForm
          mode="edit"
          category={category}
          parentOptions={parents.items}
        />
      </div>

      <CategoryImageManager categoryId={category.id} assets={media} />
    </main>
  );
}
