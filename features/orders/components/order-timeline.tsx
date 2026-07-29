import { Badge } from "@/components/ui/badge";
import type { TrackingEventView } from "@/features/orders/types";
import { cn } from "@/lib/utils";

type OrderTimelineProps = {
  events: TrackingEventView[];
};

export function OrderTimeline({ events }: OrderTimelineProps) {
  if (events.length === 0) {
    return (
      <p className="text-body text-text-secondary">
        Tracking updates will appear here as your order progresses.
      </p>
    );
  }

  return (
    <ol className="relative space-y-0 border-l border-border pl-5">
      {events.map((event) => (
        <li key={event.id} className="relative pb-6 last:pb-0">
          <span
            className={cn(
              "absolute -left-[1.4rem] top-1 size-3 rounded-full border-2 border-surface",
              event.isCurrent ? "bg-primary" : "bg-text-secondary/40",
            )}
            aria-hidden
          />
          <div className="flex flex-wrap items-center gap-2">
            <p
              className={cn(
                "text-body font-medium",
                event.isCurrent ? "text-text-primary" : "text-text-secondary",
              )}
            >
              {event.title}
            </p>
            {event.isCurrent ? <Badge variant="info">Latest</Badge> : null}
          </div>
          {event.description ? (
            <p className="mt-1 text-caption text-text-secondary">
              {event.description}
            </p>
          ) : null}
          <p className="mt-1 text-caption text-text-secondary">
            {new Date(event.occurredAt).toLocaleString()}
          </p>
        </li>
      ))}
    </ol>
  );
}
