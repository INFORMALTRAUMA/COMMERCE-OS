"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { deleteProductAction } from "@/features/catalog/api";

type DeleteProductButtonProps = {
  productId: string;
  productName: string;
};

export function DeleteProductButton({
  productId,
  productName,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onDelete() {
    const confirmed = window.confirm(
      `Delete “${productName}”? This cannot be undone.`,
    );
    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteProductAction(productId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Product deleted");
      router.push("/admin/products");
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
