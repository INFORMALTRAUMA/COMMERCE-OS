import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Rail — a horizontally scrolling row on mobile, a grid on desktop.
 *
 * Implemented with CSS scroll-snap and nothing else: no JavaScript, no
 * hydration, native momentum, and keyboard plus screen-reader behaviour that
 * already works. It is simultaneously the fastest and the most accessible way
 * to build this, which is rare enough to be worth stating.
 *
 * Items are 72% of viewport width on mobile so the next one always peeks. Cards
 * flush to the edge are the reason shoppers miss horizontal content.
 */
type RailProps = {
  /** Desktop column count once the rail becomes a grid. */
  columns?: 3 | 4;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
};

function Rail({ columns = 4, className, children, ...props }: RailProps) {
  return (
    <ul
      {...props}
      data-slot="rail"
      className={cn(
        // Mobile: snap rail that bleeds past the container edge.
        "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-1 md:mx-0 md:px-0",
        // Desktop: an ordinary grid, no scrolling.
        "md:grid md:gap-6 md:overflow-visible",
        columns === 4 ? "md:grid-cols-4" : "md:grid-cols-3",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {children}
    </ul>
  );
}

/** A single rail item. Sized for the peek on mobile, auto on desktop. */
function RailItem({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <li
      className={cn(
        "w-[72%] shrink-0 snap-start sm:w-[46%] md:w-auto md:shrink",
        className,
      )}
    >
      {children}
    </li>
  );
}

export { Rail, RailItem };
