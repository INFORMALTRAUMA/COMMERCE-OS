"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  markAllReadAction,
  markReadAction,
} from "@/features/notifications/api";
import type { NotificationCentreView } from "@/features/notifications/types";
import { cn } from "@/lib/utils";

type NotificationCentreProps = {
  centre: NotificationCentreView;
  audience: "CUSTOMER" | "ADMIN";
  emptyMessage: string;
};

export function NotificationCentre({
  centre,
  audience,
  emptyMessage,
}: NotificationCentreProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function markOne(id: string) {
    startTransition(async () => {
      await markReadAction(id);
      router.refresh();
    });
  }

  function markAll() {
    startTransition(async () => {
      await markAllReadAction(audience);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-caption text-text-secondary">
          {centre.unreadCount} unread · {centre.totalItems} total
        </p>
        {centre.unreadCount > 0 ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            disabled={pending}
            onClick={markAll}
          >
            Mark all read
          </Button>
        ) : null}
      </div>

      {centre.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="text-body text-text-secondary">{emptyMessage}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {centre.items.map((item) => {
            const content = (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-medium text-text-primary">{item.title}</p>
                  <p className="text-caption text-text-secondary">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="mt-1 text-caption text-text-secondary">
                  {item.body}
                </p>
                <p className="mt-2 text-caption text-text-secondary">
                  {item.category} · {item.type}
                </p>
              </>
            );

            return (
              <li
                key={item.id}
                className={cn(
                  "rounded-2xl border p-4 shadow-sm",
                  item.readAt
                    ? "border-border bg-surface"
                    : "border-primary/30 bg-primary/5",
                )}
              >
                {item.href ? (
                  <Link
                    href={item.href}
                    className="block min-h-11"
                    onClick={() => {
                      if (!item.readAt) markOne(item.id);
                    }}
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className="block w-full min-h-11 text-left"
                    onClick={() => {
                      if (!item.readAt) markOne(item.id);
                    }}
                  >
                    {content}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
