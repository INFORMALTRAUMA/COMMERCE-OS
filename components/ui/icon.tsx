import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon, LucideProps } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Icon wrapper — Lucide outline icons only.
 * Sizes: small 16 · medium 20 · large 24 (UI Context).
 */
const iconVariants = cva("shrink-0 text-current", {
  variants: {
    size: {
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

type IconProps = Omit<LucideProps, "size"> &
  VariantProps<typeof iconVariants> & {
    icon: LucideIcon;
    label?: string;
  };

function Icon({
  icon: IconComponent,
  size = "md",
  className,
  label,
  ...props
}: IconProps) {
  return (
    <IconComponent
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      className={cn(iconVariants({ size }), className)}
      strokeWidth={1.75}
      {...props}
    />
  );
}

export { Icon, iconVariants };
export type { IconProps };
