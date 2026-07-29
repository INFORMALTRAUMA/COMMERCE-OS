"use client";

import Link from "next/link";

import { ShellNavList } from "@/components/layout/shell-nav-list";
import { Separator } from "@/components/ui/separator";
import { appConfig } from "@/config/app.config";
import type { AdminNavGroup } from "@/config/navigation";

type AdminSidebarProps = {
  groups: AdminNavGroup[];
  onNavigate?: () => void;
  className?: string;
};

/**
 * Admin left sidebar — capability-filtered navigation (UI Context).
 */
export function AdminSidebar({
  groups,
  onNavigate,
  className,
}: AdminSidebarProps) {
  return (
    <div className={className}>
      <div className="flex h-full flex-col gap-6 p-4">
        <div className="space-y-1 px-1">
          <p className="text-caption font-medium tracking-wide text-text-secondary uppercase">
            Admin
          </p>
          <Link
            href={appConfig.admin.basePath}
            className="text-card-title font-semibold text-text-primary"
            onClick={onNavigate}
          >
            {appConfig.name}
          </Link>
        </div>

        <Separator />

        <nav aria-label="Admin" className="flex-1">
          <ShellNavList groups={groups} onNavigate={onNavigate} />
        </nav>
      </div>
    </div>
  );
}
