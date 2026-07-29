"use client";

import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { useShell } from "@/components/layout/shell-provider";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { appConfig } from "@/config/app.config";
import type { AdminNavGroup } from "@/config/navigation";

type AdminMobileDrawerProps = {
  groups: AdminNavGroup[];
};

/**
 * Admin mobile drawer — collapsible navigation (UI Context).
 */
export function AdminMobileDrawer({ groups }: AdminMobileDrawerProps) {
  const { adminNavOpen, setAdminNavOpen } = useShell();

  return (
    <Sheet open={adminNavOpen} onOpenChange={setAdminNavOpen}>
      <SheetContent side="left" className="w-[min(100%,18rem)] p-0 md:hidden">
        <SheetHeader className="sr-only">
          <SheetTitle>{appConfig.name} navigation</SheetTitle>
        </SheetHeader>
        <AdminSidebar
          className="h-full"
          groups={groups}
          onNavigate={() => setAdminNavOpen(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
