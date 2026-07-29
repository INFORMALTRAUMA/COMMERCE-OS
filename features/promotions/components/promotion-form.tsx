"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  DiscountType,
  PromotionStatus,
  PromotionTargetType,
  PromotionView,
} from "@/features/promotions/types";

type PromotionFormProps = {
  initial?: PromotionView | null;
};

function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** datetime-local has no TZ — convert in the browser so the server doesn't assume UTC. */
function localInputToIso(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

function majorToMinor(value: string): number {
  const amount = Number.parseFloat(value.replace(/,/g, "").trim());
  if (Number.isNaN(amount) || amount < 0) {
    throw new Error("Enter a valid amount");
  }
  return Math.round(amount * 100);
}

function minorToMajor(amount: number): string {
  return (amount / 100).toFixed(2);
}

export function PromotionForm({ initial }: PromotionFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [status, setStatus] = useState<PromotionStatus>(
    initial?.status ?? "DRAFT",
  );
  const [discountType, setDiscountType] = useState<DiscountType>(
    initial?.discountType ?? "PERCENT",
  );
  const [discountValue, setDiscountValue] = useState(
    initial
      ? initial.discountType === "PERCENT"
        ? String(initial.discountValue / 100)
        : minorToMajor(initial.discountValue)
      : "10",
  );
  const [maxDiscountAmount, setMaxDiscountAmount] = useState(
    initial?.maxDiscountAmount != null
      ? minorToMajor(initial.maxDiscountAmount)
      : "",
  );
  const [couponCode, setCouponCode] = useState(initial?.couponCode ?? "");
  const [startsAt, setStartsAt] = useState(toLocalInput(initial?.startsAt));
  const [endsAt, setEndsAt] = useState(toLocalInput(initial?.endsAt));
  const [usageLimit, setUsageLimit] = useState(
    initial?.usageLimit != null ? String(initial.usageLimit) : "",
  );
  const [perCustomerLimit, setPerCustomerLimit] = useState(
    initial?.perCustomerLimit != null ? String(initial.perCustomerLimit) : "",
  );
  const [minSubtotalAmount, setMinSubtotalAmount] = useState(
    initial?.minSubtotalAmount != null
      ? minorToMajor(initial.minSubtotalAmount)
      : "",
  );
  const [targetType, setTargetType] = useState<PromotionTargetType>(
    initial?.targets[0]?.targetType ?? "ALL",
  );
  const [targetIds, setTargetIds] = useState(
    (initial?.targets ?? [])
      .map((target) => target.productId ?? target.categoryId ?? "")
      .filter(Boolean)
      .join(", "),
  );

  function buildPayload() {
    const numericDiscount = Number(discountValue);
    const resolvedDiscountValue =
      discountType === "PERCENT"
        ? Math.round(numericDiscount * 100)
        : majorToMinor(discountValue);

    const targets =
      targetType === "ALL"
        ? [{ targetType: "ALL" as const }]
        : targetIds
            .split(",")
            .map((id) => id.trim())
            .filter(Boolean)
            .map((id) =>
              targetType === "PRODUCT"
                ? { targetType: "PRODUCT" as const, productId: id }
                : { targetType: "CATEGORY" as const, categoryId: id },
            );

    return {
      name,
      description: description || null,
      kind: "COUPON" as const,
      status,
      discountType,
      discountValue: resolvedDiscountValue,
      maxDiscountAmount: maxDiscountAmount.trim()
        ? majorToMinor(maxDiscountAmount)
        : null,
      couponCode: couponCode || null,
      startsAt: localInputToIso(startsAt),
      endsAt: localInputToIso(endsAt),
      usageLimit: usageLimit ? Number(usageLimit) : null,
      perCustomerLimit: perCustomerLimit ? Number(perCustomerLimit) : null,
      minSubtotalAmount: minSubtotalAmount.trim()
        ? majorToMinor(minSubtotalAmount)
        : null,
      targets,
    };
  }

  function save() {
    startTransition(async () => {
      let payload;
      try {
        payload = buildPayload();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Invalid amount");
        return;
      }      const response = await fetch(
        initial ? `/api/promotions/${initial.id}` : "/api/promotions",
        {
          method: initial ? "PATCH" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json()) as {
        success: boolean;
        data?: PromotionView;
        error?: { message?: string };
      };
      if (!result.success || !result.data) {
        toast.error(result.error?.message ?? "Unable to save promotion");
        return;
      }
      toast.success(initial ? "Promotion updated" : "Promotion created");
      router.push("/admin/promotions");
      router.refresh();
    });
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <Field label="Name" required>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="min-h-11"
        />
      </Field>
      <Field label="Description">
        <Textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
        />
      </Field>
      <Field label="Coupon code" required>
        <Input
          value={couponCode}
          onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
          className="min-h-11"
          placeholder="SAVE10"
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status">
          <select
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as PromotionStatus)
            }
          >
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
        <Field label="Discount type">
          <select
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3"
            value={discountType}
            onChange={(event) =>
              setDiscountType(event.target.value as DiscountType)
            }
          >
            <option value="PERCENT">Percentage</option>
            <option value="FIXED">Fixed amount</option>
          </select>
        </Field>
      </div>
      <Field
        label={
          discountType === "PERCENT"
            ? "Percentage (e.g. 10 for 10%)"
            : "Fixed discount (e.g. 50 for ₹50.00)"
        }
        required
      >
        <Input
          value={discountValue}
          onChange={(event) => setDiscountValue(event.target.value)}
          className="min-h-11"
          inputMode="decimal"
        />
      </Field>
      <Field label="Max discount cap (optional, e.g. 100 for ₹100)">
        <Input
          value={maxDiscountAmount}
          onChange={(event) => setMaxDiscountAmount(event.target.value)}
          className="min-h-11"
          inputMode="decimal"
          placeholder="No cap"
        />
      </Field>      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Starts at (optional — blank = now)">
          <Input
            type="datetime-local"
            value={startsAt}
            onChange={(event) => setStartsAt(event.target.value)}
            className="min-h-11"
          />
        </Field>
        <Field label="Ends at (expiry, optional)">
          <Input
            type="datetime-local"
            value={endsAt}
            onChange={(event) => setEndsAt(event.target.value)}
            className="min-h-11"
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Usage limit">
          <Input
            value={usageLimit}
            onChange={(event) => setUsageLimit(event.target.value)}
            className="min-h-11"
            inputMode="numeric"
            placeholder="Unlimited"
          />
        </Field>
        <Field label="Per-customer limit">
          <Input
            value={perCustomerLimit}
            onChange={(event) => setPerCustomerLimit(event.target.value)}
            className="min-h-11"
            inputMode="numeric"
          />
        </Field>
        <Field label="Min subtotal (e.g. 500 for ₹500)">
          <Input
            value={minSubtotalAmount}
            onChange={(event) => setMinSubtotalAmount(event.target.value)}
            className="min-h-11"
            inputMode="decimal"
            placeholder="No minimum"
          />
        </Field>
      </div>
      <Field label="Applies to">
        <select
          className="min-h-11 w-full rounded-lg border border-border bg-surface px-3"
          value={targetType}
          onChange={(event) =>
            setTargetType(event.target.value as PromotionTargetType)
          }
        >
          <option value="ALL">Entire cart</option>
          <option value="PRODUCT">Specific products</option>
          <option value="CATEGORY">Specific categories</option>
        </select>
      </Field>
      {targetType !== "ALL" ? (
        <Field
          label={
            targetType === "PRODUCT"
              ? "Product IDs (comma-separated)"
              : "Category IDs (comma-separated)"
          }
        >
          <Input
            value={targetIds}
            onChange={(event) => setTargetIds(event.target.value)}
            className="min-h-11"
          />
        </Field>
      ) : null}

      <label className="flex min-h-11 items-center gap-3 text-body text-text-secondary">
        <Checkbox checked disabled />
        Automatic / stackable campaigns reserved for future modules
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          onClick={() => router.push("/admin/promotions")}
          disabled={pending}
        >
          Cancel
        </Button>
        <Button
          type="button"
          className="min-h-11"
          onClick={save}
          disabled={pending}
        >
          {pending ? "Saving…" : initial ? "Save changes" : "Create promotion"}
        </Button>
      </div>
    </div>
  );
}
