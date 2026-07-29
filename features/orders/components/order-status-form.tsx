"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  cancelAdminOrderAction,
  updateOrderStatusAction,
} from "@/features/orders/api";
import { orderStatusLabel } from "@/features/orders/lib/order-labels";
import type { OrderStatus } from "@/features/orders/types";

type OrderStatusFormProps = {
  orderId: string;
  currentStatus: OrderStatus;
  allowedTransitions: OrderStatus[];
};

export function OrderStatusForm({
  orderId,
  currentStatus,
  allowedTransitions,
}: OrderStatusFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const actionable = allowedTransitions.filter((status) => status !== "PAID");
  const [nextStatus, setNextStatus] = useState<OrderStatus | "">(
    actionable[0] ?? "",
  );

  if (actionable.length === 0) {
    return (
      <p className="text-body text-text-secondary">
        No further status changes are available for{" "}
        {orderStatusLabel(currentStatus).toLowerCase()} orders.
      </p>
    );
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!nextStatus) return;

    startTransition(async () => {
      const result =
        nextStatus === "CANCELLED"
          ? await cancelAdminOrderAction(orderId, {
              reason: "Cancelled by admin",
            })
          : await updateOrderStatusAction(orderId, { status: nextStatus });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(
        nextStatus === "CANCELLED"
          ? "Order cancelled"
          : `Order marked ${orderStatusLabel(nextStatus)}`,
      );
      router.refresh();
    });
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
      <div className="space-y-2">
        <Label>Update status</Label>
        <Select
          value={nextStatus}
          onValueChange={(value) => setNextStatus(value as OrderStatus)}
        >
          <SelectTrigger className="min-h-11 w-full">
            <SelectValue placeholder="Choose next status" />
          </SelectTrigger>
          <SelectContent>
            {actionable.map((status) => (
              <SelectItem key={status} value={status}>
                {orderStatusLabel(status)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button
        type="submit"
        className="min-h-11"
        disabled={pending || !nextStatus}
        variant={nextStatus === "CANCELLED" ? "destructive" : "default"}
      >
        {pending ? "Updating…" : "Apply status"}
      </Button>
    </form>
  );
}
