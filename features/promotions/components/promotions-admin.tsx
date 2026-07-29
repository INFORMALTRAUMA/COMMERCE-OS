"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import { appConfig } from "@/config/app.config";
import type { PromotionListResult, PromotionView } from "@/features/promotions/types";

type PromotionsAdminProps = {
  initial: PromotionListResult;
};

function discountLabel(promotion: PromotionView): string {
  if (promotion.discountType === "PERCENT") {
    return `${(promotion.discountValue / 100).toFixed(promotion.discountValue % 100 === 0 ? 0 : 1)}%`;
  }
  return formatMoneyMinor(promotion.discountValue, appConfig.defaultCurrency);
}

function statusVariant(
  status: PromotionView["status"],
): "success" | "secondary" | "warning" | "outline" {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "DRAFT":
      return "secondary";
    case "PAUSED":
      return "warning";
    default:
      return "outline";
  }
}

export function PromotionsAdmin({ initial }: PromotionsAdminProps) {
  const router = useRouter();
  const [result, setResult] = useState(initial);
  const [query, setQuery] = useState("");
  const [pending, startTransition] = useTransition();

  function refresh(nextQuery?: string) {
    startTransition(async () => {
      const params = new URLSearchParams();
      const q = nextQuery ?? query;
      if (q.trim()) params.set("query", q.trim());
      const response = await fetch(`/api/promotions?${params.toString()}`, {
        credentials: "include",
      });
      const payload = (await response.json()) as {
        success: boolean;
        data?: PromotionListResult;
        error?: { message?: string };
      };
      if (!payload.success || !payload.data) {
        toast.error(payload.error?.message ?? "Unable to load promotions");
        return;
      }
      setResult(payload.data);
    });
  }

  function archive(promotionId: string) {
    startTransition(async () => {
      const response = await fetch(`/api/promotions/${promotionId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const payload = (await response.json()) as {
        success: boolean;
        error?: { message?: string };
      };
      if (!payload.success) {
        toast.error(payload.error?.message ?? "Unable to archive");
        return;
      }
      toast.success("Promotion archived");
      refresh();
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          className="flex flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            refresh();
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or code"
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-body"
          />
          <Button type="submit" variant="outline" className="min-h-11" disabled={pending}>
            Search
          </Button>
        </form>
        <Button asChild className="min-h-11">
          <Link href="/admin/promotions/new">Create promotion</Link>
        </Button>
      </div>

      {result.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-body text-text-secondary">
          No promotions yet. Create a coupon to offer percentage or fixed
          discounts.
        </p>
      ) : (
        <ul className="space-y-3">
          {result.items.map((promotion) => (
            <li
              key={promotion.id}
              className="rounded-2xl border border-border bg-surface p-4 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-text-primary">
                      {promotion.name}
                    </p>
                    <Badge variant={statusVariant(promotion.status)}>
                      {promotion.status}
                    </Badge>
                    {promotion.couponCode ? (
                      <Badge variant="outline">{promotion.couponCode}</Badge>
                    ) : null}
                  </div>
                  <p className="text-caption text-text-secondary">
                    {discountLabel(promotion)} · used {promotion.usageCount}
                    {promotion.usageLimit != null
                      ? ` / ${promotion.usageLimit}`
                      : ""}
                    {promotion.endsAt
                      ? ` · expires ${new Date(promotion.endsAt).toLocaleDateString()}`
                      : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button asChild variant="outline" className="min-h-11">
                    <Link href={`/admin/promotions/${promotion.id}`}>Edit</Link>
                  </Button>
                  {promotion.status !== "ARCHIVED" ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11"
                      disabled={pending}
                      onClick={() => archive(promotion.id)}
                    >
                      Archive
                    </Button>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
