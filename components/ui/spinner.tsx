import * as React from "react";

import { cn } from "@/lib/utils";

type SpinnerProps = React.ComponentProps<"div"> & {
  label?: string;
};

/**
 * Loading spinner — fast, calm motion; respects reduced-motion via globals.
 */
function Spinner({ className, label = "Loading", ...props }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      data-slot="spinner"
      className={cn(
        "size-8 animate-spin rounded-full border-2 border-border border-t-primary",
        className,
      )}
      {...props}
    />
  );
}

export { Spinner };
