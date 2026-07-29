import * as React from "react";

import { cn } from "@/lib/utils";

type InputProps = Omit<React.ComponentProps<"input">, "size"> & {
  /** `sm` — dense professional forms (checkout, admin filters). */
  size?: "default" | "sm";
};

/**
 * Text input — labels live above via Field.
 * Default keeps 44px touch targets; `sm` is for dense commerce forms.
 */
function Input({ className, type, size = "default", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size}
      className={cn(
        "w-full min-w-0 border border-border bg-surface text-text-primary transition-colors outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-caption file:font-medium file:text-text-primary placeholder:text-text-secondary focus-visible:border-text-primary focus-visible:ring-1 focus-visible:ring-text-primary/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-50 aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error/25",
        size === "sm"
          ? "h-7 rounded-none px-2 py-0 text-[0.8125rem] leading-none"
          : "h-11 rounded-lg px-3 py-2 text-body",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
export type { InputProps };
