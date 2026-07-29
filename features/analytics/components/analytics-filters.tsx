"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AnalyticsPreset } from "@/features/analytics/types/analytics-explorer";
import { cn } from "@/lib/utils";

const PRESETS: { id: AnalyticsPreset; label: string }[] = [
  { id: "7d", label: "7 days" },
  { id: "14d", label: "14 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
  { id: "custom", label: "Custom" },
];

type AnalyticsFiltersProps = {
  preset: AnalyticsPreset;
  from?: string;
  to?: string;
  exportHref: string;
};

export function AnalyticsFilters({
  preset,
  from,
  to,
  exportHref,
}: AnalyticsFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [customFrom, setCustomFrom] = useState(from ?? "");
  const [customTo, setCustomTo] = useState(to ?? "");
  const [showCustom, setShowCustom] = useState(preset === "custom");

  function apply(next: {
    preset: AnalyticsPreset;
    from?: string;
    to?: string;
  }) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("preset", next.preset);
    if (next.preset === "custom" && next.from && next.to) {
      params.set("from", next.from);
      params.set("to", next.to);
    } else {
      params.delete("from");
      params.delete("to");
    }
    startTransition(() => {
      router.push(`/admin/analytics?${params.toString()}`);
    });
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
      <div className="space-y-3">
        <p className="text-caption font-medium text-text-secondary">
          Date range
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={pending}
              onClick={() => {
                if (item.id === "custom") {
                  setShowCustom(true);
                  return;
                }
                setShowCustom(false);
                apply({ preset: item.id });
              }}
              className={cn(
                "min-h-11 rounded-xl border px-3 text-caption font-medium transition-colors",
                preset === item.id && !showCustom
                  ? "border-primary bg-primary text-primary-foreground"
                  : showCustom && item.id === "custom"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface text-text-primary hover:bg-surface-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        {showCustom ? (
          <div className="flex flex-wrap items-end gap-2">
            <label className="space-y-1 text-caption text-text-secondary">
              From
              <Input
                type="date"
                value={customFrom}
                onChange={(event) => setCustomFrom(event.target.value)}
                className="min-h-11 w-[11rem]"
              />
            </label>
            <label className="space-y-1 text-caption text-text-secondary">
              To
              <Input
                type="date"
                value={customTo}
                onChange={(event) => setCustomTo(event.target.value)}
                className="min-h-11 w-[11rem]"
              />
            </label>
            <Button
              type="button"
              disabled={pending || !customFrom || !customTo}
              className="min-h-11"
              onClick={() =>
                apply({
                  preset: "custom",
                  from: customFrom,
                  to: customTo,
                })
              }
            >
              Apply
            </Button>
          </div>
        ) : null}
      </div>

      <Button asChild variant="outline" className="min-h-11 shrink-0">
        <Link href={exportHref}>Export CSV</Link>
      </Button>
    </div>
  );
}
