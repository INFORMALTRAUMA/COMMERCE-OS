"use client";

import * as React from "react";

export type UseInViewOnceOptions = {
  /** Intersection ratio required to fire. Default 0 (any pixel). */
  threshold?: number;
  /** Root margin for the observer. Default pulls the trigger slightly early. */
  rootMargin?: string;
  /** When true, skip observing and treat as already in view. */
  disabled?: boolean;
};

function hasReachedViewport(node: Element): boolean {
  // True once the top edge has entered (or passed) the viewport — covers
  // normal scroll and fast jumps that skip an intersecting frame.
  return node.getBoundingClientRect().top < window.innerHeight;
}

/**
 * One-shot IntersectionObserver — becomes true the first time the element
 * reaches the viewport, then disconnects. Use for below-fold reveals.
 *
 * When `disabled` is true (e.g. reduced motion), `inView` is always true.
 */
export function useInViewOnce<T extends Element = HTMLElement>(
  options: UseInViewOnceOptions = {},
): {
  ref: React.RefObject<T | null>;
  inView: boolean;
} {
  const {
    threshold = 0,
    rootMargin = "0px 0px -4% 0px",
    disabled = false,
  } = options;

  const ref = React.useRef<T | null>(null);
  const [observed, setObserved] = React.useState(false);

  React.useEffect(() => {
    if (disabled) {
      setObserved(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const reveal = () => setObserved(true);

    if (hasReachedViewport(node)) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);

    // Backup for browsers that skip IO callbacks on very fast scrolls.
    const onScroll = () => {
      if (!hasReachedViewport(node)) return;
      reveal();
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [disabled, threshold, rootMargin]);

  return { ref, inView: disabled || observed };
}
