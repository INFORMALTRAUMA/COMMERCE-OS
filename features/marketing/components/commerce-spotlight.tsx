"use client";

import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Gift,
  Leaf,
  Percent,
  Sparkles,
  Star,
  Timer,
  Truck,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { spotlightConfig } from "@/config/spotlight.config";
import { useCart } from "@/features/cart/components/cart-provider";
import {
  formatCountdown,
  selectSpotlightItems,
} from "@/features/marketing/lib/spotlight-personalize";
import type {
  PublishedSpotlightsView,
  SpotlightItemView,
} from "@/features/marketing/types/spotlight";
import { usePrefersReducedMotion } from "@/features/storefront/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

type CommerceSpotlightProps = {
  data: PublishedSpotlightsView;
};

function resolveTone(tone: string) {
  const key = tone in spotlightConfig.tones ? tone : "muted";
  return spotlightConfig.tones[key as keyof typeof spotlightConfig.tones];
}

function readIsFirstVisit(): boolean {
  try {
    return !window.localStorage.getItem(spotlightConfig.visitStorageKey);
  } catch {
    return true;
  }
}

function markVisited() {
  try {
    window.localStorage.setItem(spotlightConfig.visitStorageKey, "1");
  } catch {
    /* ignore */
  }
}

function SpotlightGlyph({
  iconKey,
  color,
}: {
  iconKey: string | null;
  color: string;
}) {
  const className = "size-4 shrink-0 opacity-70";
  const props = {
    className,
    strokeWidth: 1.5 as const,
    "aria-hidden": true as const,
    style: { color },
  };

  switch (iconKey) {
    case "sparkles":
      return <Sparkles {...props} />;
    case "truck":
      return <Truck {...props} />;
    case "gift":
      return <Gift {...props} />;
    case "timer":
      return <Timer {...props} />;
    case "star":
      return <Star {...props} />;
    case "percent":
      return <Percent {...props} />;
    case "leaf":
      return <Leaf {...props} />;
    case "flame":
      return <Flame {...props} />;
    default:
      return null;
  }
}

/**
 * Commerce Spotlight — the emotional hook under the navbar.
 *
 * Auto-rotation uses a full-bleed countdown bar and a clipped vertical ticker
 * handoff. Hover and focus pause rotation so shoppers can finish reading.
 */
export function CommerceSpotlight({ data }: CommerceSpotlightProps) {
  const { itemCount, isReady } = useCart();
  const [entered, setEntered] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const reduceMotion = usePrefersReducedMotion();
  /** Bumped on manual slide changes so the autoplay interval restarts. */
  const [autoplayEpoch, setAutoplayEpoch] = React.useState(0);
  const [now, setNow] = React.useState(() => new Date());
  const touchStartX = React.useRef<number | null>(null);

  const rotationMs = Math.min(
    spotlightConfig.maxRotationMs,
    Math.max(
      spotlightConfig.minRotationMs,
      data.rotationMs || spotlightConfig.defaultRotationMs,
    ),
  );

  const isFirstVisit = React.useSyncExternalStore(
    () => () => {},
    readIsFirstVisit,
    () => true,
  );

  React.useEffect(() => {
    markVisited();
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const pool = React.useMemo(() => {
    return selectSpotlightItems(data.items, {
      isFirstVisit,
      hasCartItems: isReady ? itemCount > 0 : false,
      now,
    });
  }, [data.items, isFirstVisit, isReady, itemCount, now]);

  const activeIndex = pool.length > 0 ? index % pool.length : 0;
  const slideNumber = activeIndex + 1;

  React.useEffect(() => {
    if (pool.length <= 1 || paused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setIndex((current) => current + 1);
      setNow(new Date());
    }, rotationMs);
    return () => window.clearInterval(timer);
  }, [pool.length, paused, reduceMotion, autoplayEpoch, rotationMs]);

  React.useEffect(() => {
    const active = pool[activeIndex];
    if (!active?.showCountdown || !active.endsAt) return;
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [pool, activeIndex]);

  if (pool.length === 0) return null;

  const active = pool[activeIndex] as SpotlightItemView;
  const tones = resolveTone(active.backgroundTone);
  const countdown =
    active.showCountdown && active.endsAt
      ? formatCountdown(active.endsAt, now)
      : null;
  const multi = pool.length > 1;
  const trackIdle = `color-mix(in oklab, ${tones.foreground} 40%, transparent)`;

  function go(delta: number) {
    setIndex((current) => current + delta);
    setAutoplayEpoch((epoch) => epoch + 1);
  }

  function goTo(next: number) {
    setIndex(next);
    setAutoplayEpoch((epoch) => epoch + 1);
  }

  function onTouchStart(event: React.TouchEvent) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
    setPaused(true);
  }

  function onTouchEnd(event: React.TouchEvent) {
    if (touchStartX.current == null) {
      setPaused(false);
      return;
    }
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= 40) {
      go(delta < 0 ? 1 : -1);
    }
    setPaused(false);
  }

  return (
    <div
      role="region"
      aria-label="Store highlights"
      aria-roledescription={multi ? "carousel" : undefined}
      aria-live="polite"
      className={cn(
        "relative w-full border-b border-rule transition-[opacity,transform] ease-brand",
        entered ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
      )}
      style={{
        background: tones.background,
        color: tones.foreground,
        transitionDuration: `${spotlightConfig.entranceMs}ms`,
        minHeight: "3.5rem",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="mx-auto flex min-h-14 w-full max-w-(--chrome-max) items-center gap-2.5 px-(--chrome-pad) py-2.5 pb-3 md:min-h-16 md:gap-4 md:py-0 md:pb-0.5">
        {multi ? (
          <button
            type="button"
            aria-label="Previous highlight"
            onClick={() => go(-1)}
            className="hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-90 transition-[opacity,background-color,transform] duration-(--dur-move) ease-brand hover:bg-white/10 hover:opacity-100 active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:inline-flex"
            style={{ color: tones.foreground }}
          >
            <ChevronLeft className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}

        <div className="relative min-h-11 min-w-0 flex-1 overflow-hidden md:min-h-11">
          <div
            key={`${active.id}-${index}`}
            className="flex h-full min-w-0 items-center gap-2.5 md:gap-4"
            style={
              reduceMotion
                ? undefined
                : {
                    animation: "spotlight-ticker-in 520ms var(--ease) both",
                  }
            }
          >
            <SpotlightGlyph
              iconKey={active.iconKey}
              color={tones.foreground}
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-0.5 md:flex-row md:items-baseline md:gap-3">
                {active.eyebrow ? (
                  <p
                    className="text-eyebrow shrink-0 uppercase tracking-[0.12em]"
                    style={{ color: tones.muted }}
                  >
                    {active.eyebrow}
                  </p>
                ) : null}
                <p className="line-clamp-2 text-[0.9375rem] leading-snug font-medium tracking-tight md:line-clamp-none md:truncate md:text-[0.9375rem]">
                  {active.headline}
                </p>
                {countdown ? (
                  <p
                    className="font-medium tabular-nums text-caption md:text-body"
                    data-numeric
                    style={{ color: tones.muted }}
                  >
                    Ends in {countdown}
                  </p>
                ) : active.description ? (
                  <p
                    className="hidden truncate text-caption md:inline"
                    style={{ color: tones.muted }}
                  >
                    {active.description}
                  </p>
                ) : null}
              </div>
            </div>

            {active.ctaLabel && active.ctaHref ? (
              <Link
                href={active.ctaHref}
                className="group/cta inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md px-1.5 text-caption font-medium tracking-tight underline-offset-4 transition-opacity duration-(--dur-move) ease-brand hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-10 md:px-0 md:text-body"
                style={{ color: tones.foreground }}
              >
                <span className="max-w-[5.5rem] truncate md:max-w-none">
                  {active.ctaLabel}
                </span>
                <span
                  aria-hidden
                  className="transition-transform duration-(--dur-move) ease-brand group-hover/cta:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            ) : null}
          </div>
        </div>

        {multi ? (
          <>
            <button
              type="button"
              aria-label="Next highlight"
              onClick={() => go(1)}
              className="hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-md opacity-90 transition-[opacity,background-color,transform] duration-(--dur-move) ease-brand hover:bg-white/10 hover:opacity-100 active:translate-y-px focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:inline-flex"
              style={{ color: tones.foreground }}
            >
              <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
            </button>

            <p
              className="hidden shrink-0 font-medium tabular-nums text-caption md:block"
              data-numeric
              style={{ color: tones.muted }}
              aria-hidden
            >
              {String(slideNumber).padStart(2, "0")}
              <span className="mx-1 opacity-50">/</span>
              {String(pool.length).padStart(2, "0")}
            </p>

            <div
              className="flex w-16 shrink-0 items-stretch gap-1 sm:w-24 md:w-[4.5rem] md:items-center"
              role="tablist"
              aria-label="Highlight slides"
            >
              {pool.map((item, railIndex) => {
                const isActive = railIndex === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show highlight ${railIndex + 1} of ${pool.length}`}
                    onClick={() => goTo(railIndex)}
                    className={cn(
                      // Tall hit area on mobile; visual bar stays hairline.
                      "flex min-h-11 flex-1 cursor-pointer items-end rounded-none pb-1 transition-opacity duration-(--dur-move) ease-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:min-h-0 md:items-center md:pb-0",
                      isActive ? "opacity-100" : "opacity-35 hover:opacity-70",
                    )}
                  >
                    <span
                      className="block h-1 w-full rounded-full md:h-1.5 md:rounded-none"
                      style={{ background: tones.foreground }}
                      aria-hidden
                    />
                  </button>
                );
              })}
            </div>
          </>
        ) : null}
      </div>

      {multi && !reduceMotion ? (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1"
          style={{ background: trackIdle }}
          aria-hidden
        >
          <div
            key={`progress-${active.id}-${index}-${autoplayEpoch}`}
            className="h-full origin-left"
            style={{
              background: tones.foreground,
              animation: `spotlight-progress ${rotationMs}ms linear forwards`,
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
