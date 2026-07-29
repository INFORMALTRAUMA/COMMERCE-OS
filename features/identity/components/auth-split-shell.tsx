import type { ReactNode } from "react";

import { appConfig } from "@/config/app.config";
import { cn } from "@/lib/utils";

type AuthSplitShellProps = {
  editorial: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
  className?: string;
  /** Tighter vertical rhythm for taller forms (sign-up). */
  compact?: boolean;
  /** Stagger logo + heading entrance (children stagger themselves). */
  stagger?: boolean;
};

/**
 * Split auth chrome — editorial plane + centered form column.
 * Left panel is desktop-only; mobile shows the form alone, centered.
 */
export function AuthSplitShell({
  editorial,
  title,
  description,
  children,
  className,
  compact = false,
  stagger = false,
}: AuthSplitShellProps) {
  return (
    <div
      className={cn(
        "relative grid overflow-hidden lg:grid-cols-2",
        compact ? "h-dvh max-h-dvh" : "min-h-dvh",
      )}
    >
      {editorial}

      <section
        className={cn(
          "relative flex items-center justify-center overflow-hidden",
          "lg:shadow-[-12px_0_40px_-28px_rgb(28_25_23/0.18)]",
          compact
            ? "px-5 py-4 sm:px-7 lg:px-10 xl:px-12"
            : "px-5 py-10 sm:px-8 lg:px-12 xl:px-16",
        )}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_5%,transparent),transparent_60%)] lg:hidden"
        />

        <div
          className={cn(
            "relative w-full",
            compact ? "max-w-[400px]" : "max-w-[420px]",
            !stagger && "animate-[signin-card-in_520ms_var(--ease)_both]",
            className,
          )}
        >
          <div
            className={cn(
              compact ? "mb-3 lg:hidden" : "mb-8 lg:hidden",
              stagger && "auth-enter",
            )}
          >
            <p className="text-caption font-medium tracking-[0.16em] text-text-secondary uppercase">
              {appConfig.name}
            </p>
          </div>

          <header
            className={cn(
              compact ? "mb-3.5 space-y-0.5" : "mb-9 space-y-2.5",
              stagger && "auth-enter",
            )}
            style={stagger ? { animationDelay: "60ms" } : undefined}
          >
            <h1
              className={cn(
                "font-semibold tracking-[-0.03em] text-text-primary",
                compact
                  ? "text-[clamp(1.375rem,3vw,1.625rem)]"
                  : "text-[clamp(1.875rem,4vw,2.375rem)]",
              )}
            >
              {title}
            </h1>
            <p
              className={cn(
                "text-text-secondary",
                compact
                  ? "text-[0.8125rem] leading-snug"
                  : "text-[0.9375rem] leading-relaxed",
              )}
            >
              {description}
            </p>
          </header>

          {children}
        </div>
      </section>
    </div>
  );
}

export function authInputClassName(
  focused: boolean,
  compact = false,
  invalid = false,
) {
  return cn(
    "transition-[border-color,box-shadow,background-color] duration-(--dur-move) ease-brand",
    compact
      ? "h-9 min-h-9 rounded-xl px-3 text-[0.875rem]"
      : "h-12 min-h-12 rounded-2xl px-4",
    focused &&
      !invalid &&
      "border-text-primary shadow-[0_0_0_3px_color-mix(in_oklab,var(--primary)_10%,transparent)]",
    invalid &&
      "border-error shadow-[0_0_0_3px_color-mix(in_oklab,var(--error)_14%,transparent)]",
  );
}

/** Stagger delay helper — ~60ms steps, Linear/Stripe feel. */
export function authStaggerDelay(step: number): { animationDelay: string } {
  return { animationDelay: `${Math.max(0, step) * 60}ms` };
}
