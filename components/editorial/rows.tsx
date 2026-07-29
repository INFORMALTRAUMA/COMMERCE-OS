import { ChevronRight } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Rows — the manage-grammar list.
 *
 * Account, cart, checkout and admin all need to present saved data legibly, and
 * the reflex is a grid of bordered cards. Rows replaces that: hairline rules
 * between items, no box, no shadow, no nesting. Separation comes from the rule,
 * hierarchy from weight and colour.
 *
 * Deliberately narrow: a label, a title, a line of meta, and exactly one
 * trailing element. Anything needing more than that is a different component,
 * not another variant here — otherwise this becomes a table library.
 *
 * A row is either navigational (`href`) or holds its own control (`action`),
 * never both. The union below makes the nested-interactive-element bug
 * unrepresentable rather than merely discouraged.
 *
 * Kept as a Server Component — density is passed via cloneElement, not context.
 */
type RowsProps = {
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
  /** Denser rhythm for account / checkout-adjacent lists. */
  compact?: boolean;
};

function Rows({ className, children, compact = false, ...props }: RowsProps) {
  return (
    <ul
      {...props}
      data-slot="rows"
      data-compact={compact || undefined}
      className={cn("border-rule border-b", className)}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement<{ compact?: boolean }>(child)) {
          return child;
        }
        return React.cloneElement(child, { compact });
      })}
    </ul>
  );
}

type RowsItemBase = {
  /** Small uppercase label above the title, for a row that needs naming. */
  label?: string;
  title: React.ReactNode;
  meta?: React.ReactNode;
  /** Right-aligned static content: a price, a status, a count. */
  trailing?: React.ReactNode;
  className?: string;
  /** Injected by parent `Rows` when `compact` is set. */
  compact?: boolean;
};

type RowsItemProps =
  | (RowsItemBase & { href: string; action?: never })
  | (RowsItemBase & { href?: never; action?: React.ReactNode });

function RowsItem({
  label,
  title,
  meta,
  trailing,
  href,
  action,
  className,
  compact = false,
}: RowsItemProps) {
  const body = (
    <>
      <span
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          compact ? "gap-0.5" : "gap-1",
        )}
      >
        {label ? (
          <span className="text-eyebrow text-text-secondary uppercase">
            {label}
          </span>
        ) : null}
        <span
          className={cn(
            "font-medium text-text-primary",
            compact ? "text-caption" : "text-body",
          )}
        >
          {title}
        </span>
        {meta ? (
          <span
            className={cn(
              "text-text-secondary",
              compact ? "text-[0.6875rem]" : "text-caption",
            )}
          >
            {meta}
          </span>
        ) : null}
      </span>
      {trailing ? (
        <span
          className={cn(
            "shrink-0 text-text-secondary",
            compact ? "text-[0.6875rem]" : "text-caption",
          )}
        >
          {trailing}
        </span>
      ) : null}
    </>
  );

  return (
    <li data-slot="rows-item" className={cn("border-rule border-t", className)}>
      {href ? (
        <Link
          href={href}
          className={cn(
            "group focus-visible:ring-ring flex items-center focus-visible:ring-2 focus-visible:outline-none",
            compact ? "min-h-10 gap-3 py-2.5" : "min-h-14 gap-4 py-4",
          )}
        >
          {body}
          <ChevronRight
            className="text-text-secondary ease-brand ml-1 size-4 shrink-0 transition-transform duration-(--dur-tap) group-hover:translate-x-0.5"
            strokeWidth={1.5}
            aria-hidden
          />
        </Link>
      ) : (
        <div
          className={cn(
            "flex items-center",
            compact ? "min-h-10 gap-3 py-2.5" : "min-h-14 gap-4 py-4",
          )}
        >
          {body}
          {action ? <span className="shrink-0">{action}</span> : null}
        </div>
      )}
    </li>
  );
}

Rows.Item = RowsItem;

export { Rows };
