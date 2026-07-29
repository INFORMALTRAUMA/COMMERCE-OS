"use client";

import { ChevronDown } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import * as React from "react";

import type { ExploreIntentId } from "@/config/explore-nav.config";
import type { ExploreMenuModel } from "@/features/navigation/lib/build-explore-menu";
import { cn } from "@/lib/utils";

type ExploreNavProps = {
  menu: ExploreMenuModel;
  activeId: string | null;
  onOpen: (id: string, immediate?: boolean) => void;
  onClose: (immediate?: boolean) => void;
  onCancelClose: () => void;
  /** Lets the header return focus into a trigger after Escape from the panel. */
  onFocusTriggerReady?: (focus: (id: string) => void) => void;
};

/**
 * Center-zone intent menubar only — no layout chrome, no mega panel.
 * Panel is owned by the header so it can span the full navbar container.
 */
export function ExploreNav({
  menu,
  activeId,
  onOpen,
  onClose,
  onCancelClose,
  onFocusTriggerReady,
}: ExploreNavProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ?? "";
  const triggerRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());

  const triggerIds = React.useMemo(
    () => menu.intents.map((intent) => intent.id),
    [menu.intents],
  );

  const focusTrigger = React.useCallback((id: string) => {
    triggerRefs.current.get(id)?.focus();
  }, []);

  React.useEffect(() => {
    onFocusTriggerReady?.(focusTrigger);
  }, [focusTrigger, onFocusTriggerReady]);

  function onTriggerKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: ExploreIntentId,
  ) {
    const index = triggerIds.indexOf(id);
    if (index < 0) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = triggerIds[(index + 1) % triggerIds.length];
      if (next) {
        focusTrigger(next);
        onOpen(next, true);
      }
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      const prev =
        triggerIds[(index - 1 + triggerIds.length) % triggerIds.length];
      if (prev) {
        focusTrigger(prev);
        onOpen(prev, true);
      }
    }

    if (
      event.key === "ArrowDown" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      onOpen(id, true);
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>(`#explore-panel-${id} a`)
          ?.focus();
      });
    }

    if (event.key === "Escape") {
      onClose(true);
    }
  }

  return (
    <ul
      role="menubar"
      aria-label="Shop"
      className="flex flex-nowrap items-center justify-center gap-0"
      onMouseEnter={onCancelClose}
    >
      {menu.intents.map((intent) => {
        const expanded = activeId === intent.id;
        const pageActive = intent.matchesPath(pathname, search);

        return (
          <li key={intent.id} role="none" className="shrink-0">
            <button
              ref={(node) => {
                if (node) triggerRefs.current.set(intent.id, node);
                else triggerRefs.current.delete(intent.id);
              }}
              type="button"
              role="menuitem"
              aria-haspopup="true"
              aria-expanded={expanded}
              aria-controls={`explore-panel-${intent.id}`}
              data-active={pageActive || expanded ? "true" : undefined}
              className={cn(
                "group/trigger relative inline-flex h-9 cursor-pointer items-center gap-0.5 px-2.5 text-[0.875rem] tracking-tight text-text-primary transition-colors duration-(--dur-move) ease-brand lg:px-3",
                "hover:bg-nav-hover focus-visible:bg-nav-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                (pageActive || expanded) && "font-medium",
              )}
              onMouseEnter={() => onOpen(intent.id)}
              onFocus={() => onOpen(intent.id, true)}
              onClick={() =>
                activeId === intent.id ? onClose(true) : onOpen(intent.id, true)
              }
              onKeyDown={(event) => onTriggerKeyDown(event, intent.id)}
            >
              {intent.label}
              <ChevronDown
                className={cn(
                  "size-3 text-text-secondary transition-transform duration-(--dur-move) ease-brand",
                  expanded && "rotate-180 text-text-primary",
                )}
                strokeWidth={1.75}
                aria-hidden
              />
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-x-2.5 bottom-0.5 h-px origin-left scale-x-0 bg-text-primary transition-transform duration-(--dur-move) ease-brand",
                  "group-hover/trigger:scale-x-100 group-focus-visible/trigger:scale-x-100",
                  (pageActive || expanded) && "scale-x-100",
                )}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
