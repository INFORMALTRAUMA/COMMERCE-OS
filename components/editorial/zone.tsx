import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Zone — vertical rhythm for chrome and manage-grammar surfaces.
 *
 * Band handles the storefront's editorial rhythm. Zone handles everything else:
 * footers, account pages, cart, checkout. It exists so the one relationship that
 * makes a page feel considered — tight inside a group, generous between groups —
 * is expressed structurally instead of being remembered at each call site.
 *
 * `Zone` separates groups by `--zone-gap`. `Zone.Group` separates its own
 * children by `--group-gap`. Nesting anything else between the two defeats the
 * ratio, which is the whole point of the component.
 */
type ZoneProps = {
  as?: "div" | "section" | "footer" | "nav" | "aside";
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">;

function Zone({ as = "div", className, children, ...props }: ZoneProps) {
  return React.createElement(
    as,
    {
      ...props,
      "data-slot": "zone",
      className: cn("flex flex-col gap-(--zone-gap)", className),
    },
    children,
  );
}

type ZoneGroupProps = {
  as?: "div" | "section" | "nav" | "ul";
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">;

function ZoneGroup({
  as = "div",
  className,
  children,
  ...props
}: ZoneGroupProps) {
  return React.createElement(
    as,
    {
      ...props,
      "data-slot": "zone-group",
      className: cn("flex flex-col gap-(--group-gap)", className),
    },
    children,
  );
}

Zone.Group = ZoneGroup;

export { Zone };
