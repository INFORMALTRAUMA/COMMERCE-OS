"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";

import { useShell } from "@/components/layout/shell-provider";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { appConfig } from "@/config/app.config";
import { AuthControls } from "@/features/identity/components";
import { NotificationBell } from "@/features/notifications/components";

type AdminTopbarProps = {
  unreadNotifications?: number;
};

/**
 * Admin top bar — mobile menu trigger + notifications + account chrome.
 */
export function AdminTopbar({ unreadNotifications = 0 }: AdminTopbarProps) {
  const { toggleAdminNav } = useShell();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <div className="flex h-14 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 md:hidden"
            aria-label="Open menu"
            onClick={toggleAdminNav}
          >
            <Icon icon={MenuIcon} size="md" />
          </Button>
          <span className="text-caption font-medium text-text-secondary md:hidden">
            Menu
          </span>
          <Link
            href={appConfig.admin.basePath}
            className="truncate text-card-title font-semibold text-text-primary md:hidden"
          >
            {appConfig.name}
          </Link>
          <p className="hidden text-caption text-text-secondary md:block">
            Manage your store
          </p>
        </div>

        <div className="flex items-center gap-1">
          <NotificationBell
            href="/admin/notifications"
            unreadCount={unreadNotifications}
          />
          <ThemeToggle />
          <AuthControls />
        </div>
      </div>
    </header>
  );
}
