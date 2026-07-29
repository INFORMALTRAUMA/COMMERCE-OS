import Link from "next/link";

import type { DashboardInsight } from "@/features/analytics/types";
import { cn } from "@/lib/utils";

type BusinessInsightsPanelProps = {
  insights: DashboardInsight[];
};

const toneClass: Record<DashboardInsight["tone"], string> = {
  info: "border-info/30 bg-info/5",
  warning: "border-warning/30 bg-warning/5",
  success: "border-success/30 bg-success/5",
  neutral: "border-border bg-surface-muted/40",
};

export function BusinessInsightsPanel({ insights }: BusinessInsightsPanelProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5">
      <h2 className="mb-4 text-card-title font-semibold text-text-primary">
        Needs attention today
      </h2>
      <ul className="space-y-3">
        {insights.map((insight) => {
          const content = (
            <>
              <p className="font-medium text-text-primary">{insight.title}</p>
              <p className="mt-1 text-caption text-text-secondary">
                {insight.body}
              </p>
            </>
          );
          return (
            <li
              key={insight.id}
              className={cn(
                "rounded-xl border px-4 py-3",
                toneClass[insight.tone],
              )}
            >
              {insight.href ? (
                <Link href={insight.href} className="block min-h-11">
                  {content}
                </Link>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
