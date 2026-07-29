"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { deleteCategoryAction } from "@/features/catalog/api/category-actions";

type DeleteCategoryButtonProps = {
  categoryId: string;
  categoryName: string;
};

export function DeleteCategoryButton({
  categoryId,
  categoryName,
}: DeleteCategoryButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onDelete() {
    const confirmed = window.confirm(
      `Delete “${categoryName}” and its child categories? They can be restored only from the database.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteCategoryAction(categoryId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Category deleted");
      router.push("/admin/categories");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="destructive"
      disabled={pending}
      onClick={onDelete}
    >
      {pending ? "Deleting…" : "Delete"}
    </Button>
  );
}
