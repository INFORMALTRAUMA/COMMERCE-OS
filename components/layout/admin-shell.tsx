"use client";

import { AdminMobileDrawer } from "@/components/layout/admin-mobile-drawer";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { ShellProvider } from "@/components/layout/shell-provider";
import { adminNavGroups, shellConfig } from "@/config/navigation";
import { filterAdminNavGroups } from "@/features/rbac/services/permissions";
import type { StoreRole } from "@/generated/prisma/client";

type AdminShellProps = {
  children: React.ReactNode;
  role: StoreRole;
  unreadNotifications?: number;
};

/**
 * Admin application shell
 * Desktop: left sidebar + top bar + content
 * Mobile: drawer (☰) + top bar + content
 *
 * Nav is filtered on the client so Lucide icons stay in the client bundle
 * (icons cannot be passed from Server → Client Components).
 */
export function AdminShell({
  children,
  role,
  unreadNotifications = 0,
}: AdminShellProps) {
  const navGroups = filterAdminNavGroups(adminNavGroups, role);

  return (
    <ShellProvider>
      <div className="flex min-h-dvh bg-background">
        <aside
          className="hidden w-64 shrink-0 border-r border-border bg-surface md:block"
          style={{ width: shellConfig.adminSidebarWidth }}
          aria-label="Admin sidebar"
        >
          <AdminSidebar
            className="sticky top-0 h-dvh overflow-y-auto"
            groups={navGroups}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopbar unreadNotifications={unreadNotifications} />
          <AdminMobileDrawer groups={navGroups} />
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        </div>
      </div>
    </ShellProvider>
  );
}
