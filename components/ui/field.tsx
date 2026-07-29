import * as React from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldProps = React.ComponentProps<"div"> & {
  label?: string;
  htmlFor?: string;
  description?: string;
  error?: string;
  required?: boolean;
  /** Tighter label/control rhythm for dense forms. */
  compact?: boolean;
};

/**
 * Form field shell — label above control (UI Context).
 * Errors include text, never colour alone.
 */
function Field({
  className,
  label,
  htmlFor,
  description,
  error,
  required,
  compact = false,
  children,
  ...props
}: FieldProps) {
  const descriptionId = htmlFor ? `${htmlFor}-description` : undefined;
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;

  return (
    <div
      data-slot="field"
      data-compact={compact ? "true" : undefined}
      className={cn(
        "flex flex-col",
        compact ? "gap-0.5" : "gap-2",
        className,
      )}
      {...props}
    >
      {label ? (
        <Label
          htmlFor={htmlFor}
          className={cn(
            compact
              ? "gap-0.5 text-[0.625rem] leading-none font-medium tracking-[0.04em] text-text-secondary"
              : "text-caption text-text-primary",
          )}
        >
          {label}
          {required ? (
            <span className="text-error" aria-hidden>
              *
            </span>
          ) : null}
          {required ? <span className="sr-only"> (required)</span> : null}
        </Label>
      ) : null}

      {children}

      {description && !error ? (
        <p
          id={descriptionId}
          data-slot="field-description"
          className={cn(
            "text-text-secondary",
            compact ? "text-[0.5625rem] leading-snug" : "text-caption",
          )}
        >
          {description}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          data-slot="field-error"
          className={cn(
            "text-error",
            compact ? "text-[0.5625rem]" : "text-caption",
          )}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

export { Field };
export type { FieldProps };
