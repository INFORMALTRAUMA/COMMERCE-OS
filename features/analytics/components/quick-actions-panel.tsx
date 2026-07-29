import Link from "next/link";

import type { DashboardQuickAction } from "@/features/analytics/types";

type QuickActionsPanelProps = {
  actions: DashboardQuickAction[];
};

export function QuickActionsPanel({ actions }: QuickActionsPanelProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="mb-4 text-card-title font-semibold text-text-primary">
        Quick actions
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {actions.map((action) => (
          <li key={action.id}>
            <Link
              href={action.href}
              className="flex min-h-11 flex-col justify-center rounded-xl border border-border bg-surface-muted/40 px-4 py-3 transition-colors hover:bg-surface-muted"
            >
              <span className="font-medium text-text-primary">
                {action.label}
              </span>
              <span className="text-caption text-text-secondary">
                {action.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
