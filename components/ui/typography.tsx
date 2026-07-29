import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Typography scale — UI Context.
 *
 * `display` and `hero` use the merchant display face; everything else uses the
 * UI face. `price` carries tabular numerals so figures never reflow, and is
 * deliberately not bold — on a premium page the product is the loudest thing,
 * not the number.
 */
const typographyVariants = cva("text-pretty text-text-primary", {
  variants: {
    variant: {
      display: "font-display text-display font-semibold",
      hero: "font-display text-hero font-semibold tracking-tight",
      pageTitle: "text-page-title font-semibold tracking-tight",
      sectionTitle: "text-section-title font-semibold",
      cardTitle: "text-card-title font-semibold",
      label: "text-eyebrow text-text-secondary uppercase",
      body: "text-body font-normal",
      price: "text-body font-normal tracking-[-0.01em] tabular-nums",
      caption: "text-caption text-text-secondary",
      small: "text-small text-text-secondary",
      code: "font-mono text-caption",
    },
  },
  defaultVariants: {
    variant: "body",
  },
});

type TypographyTag = "h1" | "h2" | "h3" | "h4" | "p" | "span" | "label" | "code";

type TypographyProps = {
  as?: TypographyTag;
  variant?: VariantProps<typeof typographyVariants>["variant"];
  className?: string;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">;

function defaultTag(
  variant: TypographyProps["variant"],
): TypographyTag {
  if (variant === "display" || variant === "hero" || variant === "pageTitle") {
    return "h1";
  }
  if (variant === "sectionTitle") return "h2";
  if (variant === "cardTitle") return "h3";
  if (variant === "code") return "code";
  return "p";
}

function Typography({
  className,
  variant = "body",
  as,
  children,
  ...props
}: TypographyProps) {
  const Comp = as ?? defaultTag(variant);

  return React.createElement(
    Comp,
    {
      ...props,
      "data-slot": "typography",
      "data-variant": variant,
      className: cn(typographyVariants({ variant }), className),
    },
    children,
  );
}

export { Typography, typographyVariants };
