"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OrderStatus } from "@/features/orders/types";
import { orderStatusLabel } from "@/features/orders/lib/order-labels";

const STATUS_OPTIONS: Array<OrderStatus | "ALL"> = [
  "ALL",
  "PENDING_PAYMENT",
  "PAID",
  "FULFILLING",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
];

type OrderSearchProps = {
  basePath: string;
};

export function OrderSearch({ basePath }: OrderSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("query") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "ALL");

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("query", query.trim());
    if (status !== "ALL") params.set("status", status);
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <form
      onSubmit={applyFilters}
      className="flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div className="min-w-0 flex-1 space-y-1.5">
        <label htmlFor="order-query" className="text-caption text-text-secondary">
          Search
        </label>
        <Input
          id="order-query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Order number or email"
          className="min-h-11"
        />
      </div>
      <div className="w-full space-y-1.5 sm:w-48">
        <label className="text-caption text-text-secondary">Status</label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="min-h-11 w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {option === "ALL" ? "All statuses" : orderStatusLabel(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" className="min-h-11 sm:w-28">
        Filter
      </Button>
    </form>
  );
}
