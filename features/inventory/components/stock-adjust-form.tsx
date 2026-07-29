"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  adjustStockAction,
  setStockAction,
} from "@/features/inventory/api";

type StockAdjustFormProps = {
  inventoryItemId: string;
  currentOnHand: number;
};

export function StockAdjustForm({
  inventoryItemId,
  currentOnHand,
}: StockAdjustFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [mode, setMode] = useState<"adjust" | "set">("adjust");
  const [quantity, setQuantity] = useState("");
  const [onHand, setOnHand] = useState(String(currentOnHand));
  const [reason, setReason] = useState("");
  const [type, setType] = useState<"ADJUSTMENT" | "RECEIPT" | "RETURN">(
    "ADJUSTMENT",
  );

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();

    startTransition(async () => {
      const result =
        mode === "adjust"
          ? await adjustStockAction(inventoryItemId, {
              quantityChange: Number.parseInt(quantity, 10),
              reason,
              type,
            })
          : await setStockAction(inventoryItemId, {
              onHand: Number.parseInt(onHand, 10),
              reason,
            });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(mode === "adjust" ? "Stock adjusted" : "Stock updated");
      setQuantity("");
      setReason("");
      router.refresh();
    });
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
      <div className="flex flex-col gap-2">
        <Label>Adjustment mode</Label>
        <Select
          value={mode}
          onValueChange={(value) => {
            if (value === "adjust" || value === "set") setMode(value);
          }}
        >
          <SelectTrigger className="min-h-11 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="adjust">Relative change (+/−)</SelectItem>
            <SelectItem value="set">Set absolute on-hand</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {mode === "adjust" ? (
        <>
          <Field label="Quantity change" htmlFor="quantity" required>
            <Input
              id="quantity"
              inputMode="numeric"
              placeholder="e.g. 10 or -3"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              required
            />
          </Field>
          <div className="flex flex-col gap-2">
            <Label htmlFor="type">Type</Label>
            <Select
              value={type}
              onValueChange={(value) => {
                if (
                  value === "ADJUSTMENT" ||
                  value === "RECEIPT" ||
                  value === "RETURN"
                ) {
                  setType(value);
                }
              }}
            >
              <SelectTrigger id="type" className="min-h-11 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
                <SelectItem value="RECEIPT">Receipt</SelectItem>
                <SelectItem value="RETURN">Return</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      ) : (
        <Field label="On-hand quantity" htmlFor="onHand" required>
          <Input
            id="onHand"
            inputMode="numeric"
            value={onHand}
            onChange={(event) => setOnHand(event.target.value)}
            required
          />
        </Field>
      )}

      <Field label="Reason" htmlFor="reason" required>
        <Textarea
          id="reason"
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save stock change"}
      </Button>
    </form>
  );
}
