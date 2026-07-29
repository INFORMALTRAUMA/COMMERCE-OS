"use client";

import { Bell } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

type NotificationBellProps = {
  href: string;
  unreadCount: number;
  label?: string;
};

export function NotificationBell({
  href,
  unreadCount,
  label = "Notifications",
}: NotificationBellProps) {
  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="relative min-h-11 min-w-11"
      aria-label={
        unreadCount > 0 ? `${label}, ${unreadCount} unread` : label
      }
    >
      <Link href={href}>
        <Icon icon={Bell} size="md" />
        {unreadCount > 0 ? (
          <span
            className={cn(
              "absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] font-semibold text-white",
            )}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
