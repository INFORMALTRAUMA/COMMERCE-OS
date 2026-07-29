"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { shipOrderAction } from "@/features/orders/api";

type ShipOrderFormProps = {
  orderId: string;
  canShip: boolean;
};

export function ShipOrderForm({ orderId, canShip }: ShipOrderFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [trackingNumber, setTrackingNumber] = useState("");
  const [carrier, setCarrier] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [provider, setProvider] = useState("manual");

  if (!canShip) {
    return (
      <p className="text-body text-text-secondary">
        Shipping is available after payment, while the order is being fulfilled.
      </p>
    );
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await shipOrderAction(orderId, {
        trackingNumber,
        carrier,
        trackingUrl,
        provider,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Order marked as shipped");
      setTrackingNumber("");
      setCarrier("");
      setTrackingUrl("");
      router.refresh();
    });
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      <Field label="Courier provider" htmlFor="provider">
        <Select value={provider} onValueChange={setProvider}>
          <SelectTrigger id="provider" className="min-h-11 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="manual">Manual</SelectItem>
            <SelectItem value="delhivery">Delhivery (future)</SelectItem>
          </SelectContent>
        </Select>
      </Field>

      <Field label="Tracking number" htmlFor="trackingNumber" required>
        <Input
          id="trackingNumber"
          value={trackingNumber}
          onChange={(event) => setTrackingNumber(event.target.value)}
          className="min-h-11"
          required
        />
      </Field>

      <Field label="Carrier name" htmlFor="carrier">
        <Input
          id="carrier"
          value={carrier}
          onChange={(event) => setCarrier(event.target.value)}
          className="min-h-11"
          placeholder="Delhivery, BlueDart…"
        />
      </Field>

      <Field label="Tracking URL" htmlFor="trackingUrl">
        <Input
          id="trackingUrl"
          value={trackingUrl}
          onChange={(event) => setTrackingUrl(event.target.value)}
          className="min-h-11"
          inputMode="url"
          placeholder="https://"
        />
      </Field>

      <Button type="submit" className="min-h-11 w-full sm:w-auto" disabled={pending}>
        {pending ? "Shipping…" : "Create shipment"}
      </Button>
    </form>
  );
}
