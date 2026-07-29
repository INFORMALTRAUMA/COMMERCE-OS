import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Band — the only vertical unit of a storefront page.
 *
 * Two widths exist and the distinction is the whole visual language:
 * `bleed` lets photography run edge to edge, `hold` keeps shoppable content
 * inside the same measure as the header (`--content-max`), not a narrower
 * legacy 6xl column that leaves empty gutters on desktop.
 *
 * A Band never draws a border or a shadow. Separation is space and rule.
 */
type BandProps = {
  width?: "bleed" | "hold";
  /** Suppress the leading band gap — for the first band under the header. */
  flush?: boolean;
  as?: "section" | "div" | "aside";
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">;

function Band({
  width = "hold",
  flush = false,
  as = "section",
  className,
  children,
  ...props
}: BandProps) {
  return React.createElement(
    as,
    {
      ...props,
      "data-slot": "band",
      "data-width": width,
      className: cn(
        "w-full",
        !flush && "mt-(--band-gap)",
        width === "hold" &&
          "mx-auto max-w-(--content-max) px-(--content-pad)",
        className,
      ),
    },
    children,
  );
}

export { Band };
