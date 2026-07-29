import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Page container — mobile-first max widths, 8px spacing scale.
 */
const containerVariants = cva("mx-auto w-full px-(--content-pad)", {
  variants: {
    size: {
      sm: "max-w-2xl",
      md: "max-w-4xl",
      lg: "max-w-(--content-max)",
      full: "max-w-none",
    },
  },
  defaultVariants: {
    size: "lg",
  },
});

function Container({
  className,
  size = "lg",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof containerVariants>) {
  return (
    <div
      data-slot="container"
      className={cn(containerVariants({ size }), className)}
      {...props}
    />
  );
}

/**
 * Vertical / horizontal stack using the 8px spacing system.
 */
const stackVariants = cva("flex", {
  variants: {
    direction: {
      column: "flex-col",
      row: "flex-row items-center",
    },
    gap: {
      1: "gap-1",
      2: "gap-2",
      3: "gap-4",
      4: "gap-6",
      5: "gap-8",
      6: "gap-10",
      7: "gap-12",
      8: "gap-16",
    },
  },
  defaultVariants: {
    direction: "column",
    gap: 3,
  },
});

function Stack({
  className,
  direction = "column",
  gap = 3,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof stackVariants>) {
  return (
    <div
      data-slot="stack"
      className={cn(stackVariants({ direction, gap }), className)}
      {...props}
    />
  );
}

export { Container, Stack, containerVariants, stackVariants };
