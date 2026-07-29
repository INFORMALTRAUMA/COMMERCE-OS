"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cancelCustomerOrderAction } from "@/features/orders/api";

type CancelOrderButtonProps = {
  orderId: string;
};

export function CancelOrderButton({ orderId }: CancelOrderButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function onCancel() {
    startTransition(async () => {
      const result = await cancelCustomerOrderAction(orderId, {
        reason: "Cancelled by customer",
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Order cancelled");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="min-h-11"
      disabled={pending}
      onClick={onCancel}
    >
      {pending ? "Cancelling…" : "Cancel order"}
    </Button>
  );
}
