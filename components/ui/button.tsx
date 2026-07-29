import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

/**
 * Button — UI Context
 *
 * The default action is ink, not a colour: it reads premium in every vertical
 * and never competes with merchant photography. Colour arrives only when a
 * merchant opts into an expressive palette, or for destructive intent.
 *
 * Touch targets are 44px minimum, 48px (`lg`) for a screen's primary action.
 * Transitions use the shared easing and tap duration rather than `transition-all`.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-colors duration-(--dur-tap) ease-brand outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default:
          "border border-[var(--btn-border,transparent)] bg-[var(--btn-bg,var(--primary))] text-[var(--btn-fg,var(--primary-foreground))] hover:bg-[var(--btn-hover-bg,var(--primary-hover))]",
        outline:
          "border-border bg-transparent text-text-primary hover:bg-surface-muted",
        secondary:
          "border-border bg-surface text-text-primary hover:bg-surface-muted",
        ghost: "text-text-primary hover:bg-surface-muted",
        /*
         * Chrome navigation. Ink weight rather than secondary grey — a nav item
         * in muted text reads as disabled, which is fatal for the one control
         * that opens the department map. The resting state carries no
         * decoration, so hover has somewhere to go.
         */
        nav: "relative font-normal text-text-primary transition-[background-color,color] duration-(--dur-move) ease-brand hover:bg-nav-hover data-[active=true]:font-medium after:pointer-events-none after:absolute after:inset-x-3 after:bottom-1.5 after:h-px after:origin-left after:scale-x-0 after:bg-text-primary after:transition-transform after:duration-(--dur-move) after:ease-brand hover:after:scale-x-100 data-[active=true]:after:scale-x-100",
        destructive:
          "bg-error text-background hover:bg-error/90 focus-visible:ring-error",
        link: "text-text-primary underline underline-offset-4 hover:text-text-secondary",
      },
      size: {
        default: "min-h-11 gap-2 rounded-[var(--radius-button,var(--radius))] px-4",
        sm: "min-h-11 gap-1.5 rounded-[var(--radius-button,var(--radius))] px-3 text-[0.875rem]",
        lg: "min-h-12 gap-2 rounded-[var(--radius-button,var(--radius))] px-6 text-base",
        icon: "size-11 rounded-[var(--radius-button,var(--radius))]",
        "icon-sm": "size-11 rounded-[var(--radius-button,var(--radius))]",
        "icon-lg": "size-12 rounded-[var(--radius-button,var(--radius))]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
