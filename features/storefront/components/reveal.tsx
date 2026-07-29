"use client";

import * as React from "react";

import { useInViewOnce } from "@/features/storefront/hooks/use-in-view-once";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

/** Design-direction cap: three items × 40ms. */
export const REVEAL_STAGGER_CAP = 3;
export const REVEAL_STAGGER_MS = 40;

export type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /**
   * When true, direct children receive staggered opacity/transform delays
   * capped at REVEAL_STAGGER_CAP × REVEAL_STAGGER_MS.
   */
  staggerChildren?: boolean;
  as?: "div" | "section" | "article" | "ul" | "ol";
} & Omit<React.HTMLAttributes<HTMLElement>, "children" | "className">;

function revealStyle(entered: boolean, delayMs = 0): React.CSSProperties {
  return {
    opacity: entered ? 1 : 0,
    transform: entered ? "translateY(0)" : "translateY(0.35rem)",
    transitionProperty: "opacity, transform",
    transitionDuration: "var(--dur-move)",
    transitionTimingFunction: "var(--ease)",
    transitionDelay: entered && delayMs > 0 ? `${delayMs}ms` : "0ms",
  };
}

/**
 * Below-fold presence: opacity + slight rise on first intersection.
 * Respects prefers-reduced-motion (instant). Transform/opacity only.
 */
export function Reveal({
  children,
  className,
  staggerChildren = false,
  as = "div",
  style,
  ...rest
}: RevealProps) {
  const reduceMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLElement>({
    disabled: reduceMotion,
  });
  const entered = inView;
  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      ref.current = node;
    },
    [ref],
  );

  if (staggerChildren) {
    const items = React.Children.toArray(children);
    return React.createElement(
      as,
      { ref: setRef, className: cn(className), style, ...rest },
      items.map((child, index) => {
        const delay =
          entered && !reduceMotion
            ? Math.min(index, REVEAL_STAGGER_CAP - 1) * REVEAL_STAGGER_MS
            : 0;
        return (
          <div key={index} style={revealStyle(entered, delay)}>
            {child}
          </div>
        );
      }),
    );
  }

  return React.createElement(
    as,
    {
      ref: setRef,
      className: cn(className),
      style: { ...revealStyle(entered), ...style },
      ...rest,
    },
    children,
  );
}

export type RevealItemStyleOptions = {
  entered: boolean;
  index: number;
  reduceMotion?: boolean;
};

/** Inline style helper for grids that own their own layout (e.g. category tiles). */
export function revealItemStyle({
  entered,
  index,
  reduceMotion = false,
}: RevealItemStyleOptions): React.CSSProperties {
  if (reduceMotion) {
    return { opacity: 1, transform: "none" };
  }
  const delay = entered
    ? Math.min(index, REVEAL_STAGGER_CAP - 1) * REVEAL_STAGGER_MS
    : 0;
  return revealStyle(entered, delay);
}
