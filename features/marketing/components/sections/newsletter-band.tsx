"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { revealItemStyle } from "@/features/storefront/components/reveal";
import { useInViewOnce } from "@/features/storefront/hooks/use-in-view-once";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Newsletter — ink band before the footer.
 * Atmospheric contrast, not a bordered form card.
 */
export function NewsletterBand() {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "done">("idle");
  const [focused, setFocused] = React.useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewOnce<HTMLElement>({
    disabled: reduceMotion,
  });
  const entered = inView;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setStatus("done");
    setEmail("");
  }

  return (
    <section
      ref={ref}
      aria-labelledby="newsletter-heading"
      className="w-full bg-text-primary text-background"
    >
      <div
        className="mx-auto flex w-full max-w-(--content-max) flex-col gap-5 px-(--content-pad) py-14 md:flex-row md:items-end md:justify-between md:gap-8 md:py-16"
        style={revealItemStyle({ entered, index: 0, reduceMotion })}
      >
        <div className="min-w-0 max-w-md flex flex-col gap-1">
          <p className="text-[0.6875rem] uppercase tracking-[0.12em] text-background/55">
            The edit
          </p>
          <h2
            id="newsletter-heading"
            className="font-display text-[1.25rem] font-semibold tracking-tight text-balance md:text-[1.25rem]"
          >
            Stay in the edit
          </h2>
          <p className="text-[0.875rem] text-background/70 text-pretty transition-opacity duration-(--dur-move) ease-brand md:text-[0.75rem]">
            {focused
              ? "We’ll only write when there’s something worth opening."
              : "New arrivals and studio notes — never clutter."}
          </p>
        </div>

        {status === "done" ? (
          <p
            className="text-caption text-background"
            role="status"
            style={
              reduceMotion
                ? undefined
                : {
                    animation: "newsletter-success-in 320ms var(--ease) both",
                  }
            }
          >
            You’re on the list. Thank you.
          </p>
        ) : (
          <form
            onSubmit={onSubmit}
            className="flex w-full max-w-sm flex-col gap-2.5 sm:flex-row sm:items-stretch sm:gap-1.5"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Input
              id="newsletter-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className={cn(
                "min-h-12 flex-1 rounded-[var(--radius-lg)] border-background/25 bg-background/10 text-base text-background placeholder:text-background/45 md:min-h-10 md:rounded-md md:text-sm",
                "transition-[border-color,background-color] duration-(--dur-move) ease-brand",
                "focus-visible:border-background focus-visible:bg-background/15 focus-visible:ring-background/40",
              )}
            />
            <Button
              type="submit"
              size="sm"
              className={cn(
                "min-h-12 w-full shrink-0 border-transparent bg-background text-text-primary hover:bg-background/90 sm:w-auto md:min-h-10",
                "transition-[opacity,transform] duration-(--dur-tap) ease-brand motion-safe:hover:scale-[1.02] active:translate-y-px",
              )}
            >
              Subscribe
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
