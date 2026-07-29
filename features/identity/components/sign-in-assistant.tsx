"use client";

import {
  Gift,
  Heart,
  Lock,
  Package,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { appConfig } from "@/config/app.config";
import { useCart } from "@/features/cart/components/cart-provider";
import type { SignInContextCopy } from "@/features/identity/lib/sign-in-context";
import {
  readWishlistIds,
  subscribeWishlist,
} from "@/features/storefront/lib/wishlist-storage";
import { cn } from "@/lib/utils";

type SignInAssistantProps = {
  context: SignInContextCopy;
  continueHref: string;
  callbackUrl: string;
};

type WidgetSize = "lg" | "md" | "sm";
type WidgetDepth = "front" | "mid" | "back";

type WidgetSpec = {
  id: string;
  label: string;
  value: string;
  icon: ReactNode;
  size: WidgetSize;
  depth: WidgetDepth;
  /** Absolute placement within the lower stage. */
  position: string;
  enterDelay: string;
  motionClass: string;
};

const TRUST = [
  { label: "Better Auth", icon: Lock },
  { label: "256-bit Encryption", icon: Shield },
  { label: "Google OAuth", icon: UserRound },
  { label: "PCI Ready", icon: Sparkles },
] as const;

const SIZE_CLASS: Record<WidgetSize, string> = {
  lg: "w-[12.75rem] px-4 py-3.5",
  md: "w-[10.75rem] px-3.5 py-3",
  sm: "w-[9.25rem] px-3 py-2.5",
};

const DEPTH_CLASS: Record<WidgetDepth, string> = {
  front: "z-30 opacity-95",
  mid: "z-20 opacity-[0.78]",
  back: "z-10 opacity-[0.58] blur-[0.5px]",
};

/**
 * Premium members-lounge plane — title-first, living glass widgets, soft depth.
 */
export function SignInAssistant({ context }: SignInAssistantProps) {
  const panelRef = useRef<HTMLElement>(null);
  const [glow, setGlow] = useState({ x: 45, y: 55 });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const { itemCount, isReady, cart } = useCart();
  const wishlistCount = useSyncExternalStore(
    subscribeWishlist,
    () => readWishlistIds().length,
    () => 0,
  );

  const widgets = useMemo((): WidgetSpec[] => {
    const hasCart = isReady && (cart?.totals.lineCount ?? 0) > 0;
    const cartValue = hasCart
      ? `${itemCount} item${itemCount === 1 ? "" : "s"} waiting`
      : "Pick up anytime";
    const wishValue =
      wishlistCount > 0
        ? `${wishlistCount} saved`
        : "Saved favourites";

    return [
      {
        id: "cart",
        label: "Continue shopping",
        value: cartValue,
        icon: <ShoppingBag className="size-3.5" strokeWidth={1.5} />,
        size: "lg",
        depth: "front",
        position: "top-[8%] left-[8%]",
        enterDelay: "280ms",
        motionClass: "lounge-drift-up",
      },
      {
        id: "wishlist",
        label: "Saved favourites",
        value: wishValue,
        icon: <Heart className="size-3.5" strokeWidth={1.5} />,
        size: "md",
        depth: "mid",
        position: "top-[2%] right-[6%]",
        enterDelay: "480ms",
        motionClass: "lounge-drift-up-slow",
      },
      {
        id: "order",
        label: "Track orders",
        value: "In your account",
        icon: <Package className="size-3.5" strokeWidth={1.5} />,
        size: "md",
        depth: "mid",
        position: "top-[42%] left-[2%]",
        enterDelay: "680ms",
        motionClass: "lounge-slide-left",
      },
      {
        id: "rewards",
        label: "Earn rewards",
        value: "Member perks",
        icon: <Star className="size-3.5" strokeWidth={1.5} />,
        size: "sm",
        depth: "back",
        position: "top-[38%] right-[4%]",
        enterDelay: "880ms",
        motionClass: "lounge-tilt-soft",
      },
      {
        id: "secure",
        label: "Secure",
        value: "Protected",
        icon: <Shield className="size-3.5" strokeWidth={1.5} />,
        size: "sm",
        depth: "back",
        position: "bottom-[4%] left-[28%]",
        enterDelay: "1080ms",
        motionClass: "lounge-pulse-soft",
      },
    ];
  }, [cart?.totals.lineCount, isReady, itemCount, wishlistCount]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;

    function onMove(event: PointerEvent) {
      const rect = panel!.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      setGlow({
        x: Math.min(100, Math.max(0, nx * 100)),
        y: Math.min(100, Math.max(0, ny * 100)),
      });
      // Vision-style parallax — 8–12px
      setParallax({
        x: (nx - 0.5) * 22,
        y: (ny - 0.5) * 16,
      });
    }

    panel.addEventListener("pointermove", onMove, { passive: true });
    return () => panel.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <aside
      ref={panelRef}
      className="relative hidden min-h-dvh overflow-hidden bg-[#121110] text-white lg:flex lg:flex-col lg:border-r lg:border-white/[0.08]"
      aria-label="Welcome back"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgb(255_255_255/0.09),transparent_55%),radial-gradient(ellipse_55%_45%_at_20%_70%,rgb(255_255_255/0.05),transparent_50%),radial-gradient(ellipse_45%_40%_at_85%_55%,rgb(255_255_255/0.04),transparent_48%),linear-gradient(180deg,rgb(22_20_19)_0%,rgb(16_14_13)_55%,rgb(10_9_8)_100%)]" />
        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:40px_40px]" />
        <div className="lounge-grain absolute inset-0 opacity-[0.045]" />
        <div className="lounge-vignette absolute inset-0" />
        <div className="lounge-drift-a absolute top-[18%] left-[12%] size-48 rounded-full bg-white/[0.05] blur-3xl" />
        <div className="lounge-drift-b absolute right-[10%] bottom-[22%] size-56 rounded-full bg-white/[0.035] blur-3xl" />
        <div
          className="lounge-mouse-glow absolute size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.12),transparent_68%)] blur-2xl transition-[left,top] duration-700 ease-out"
          style={
            {
              left: `${glow.x}%`,
              top: `${glow.y}%`,
            } as CSSProperties
          }
        />
        <SoftParticles />
      </div>

      <div className="relative z-10 flex h-full flex-col px-10 py-10 xl:px-14 xl:py-12">
        <p className="text-[0.6875rem] font-medium tracking-[0.2em] text-white/45 uppercase auth-enter">
          {appConfig.name}
        </p>

        {/* Title dominates — cards decorate below */}
        <div
          className="mt-10 max-w-md space-y-3.5 auth-enter"
          style={{ animationDelay: "50ms" }}
        >
          <h2 className="text-[clamp(2.5rem,4.4vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
            Welcome back.
          </h2>
          <p className="max-w-[18rem] text-[0.9375rem] leading-relaxed text-white/50">
            Your wishlist, saved cart and recent orders are waiting.
          </p>
          {context.kind === "checkout" ? (
            <p className="text-[0.75rem] text-white/35">
              Sign in to continue your purchase.
            </p>
          ) : null}
        </div>

        <div className="relative mt-auto min-h-[15.5rem] w-full pt-10 pb-2 xl:min-h-[17.5rem]">
          <div
            className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
            style={{
              transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            }}
          >
            <MinimalConstellation />
            {widgets.map((widget) => (
              <WidgetCard key={widget.id} widget={widget} />
            ))}
          </div>
        </div>

        <ul
          className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/[0.06] pt-3 auth-enter"
          style={{ animationDelay: "180ms" }}
          aria-label="Trust"
        >
          {TRUST.map(({ label, icon: Icon }) => (
            <li
              key={label}
              className="flex items-center gap-1 text-[0.5625rem] tracking-wide text-white/40"
            >
              <Icon className="size-2.5 opacity-70" strokeWidth={1.5} aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function MinimalConstellation() {
  return (
    <div className="pointer-events-none absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden>
      <div className="relative size-24">
        <div className="absolute inset-0 rounded-full border border-white/[0.06]" />
        <div className="absolute inset-3 rounded-full border border-white/[0.04]" />
        <div className="lounge-hub-glow absolute inset-0 flex items-center justify-center">
          <div className="relative flex size-12 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05] text-white/70 shadow-[0_16px_40px_-18px_rgb(0_0_0/0.85)] backdrop-blur-[18px]">
            <ShoppingBag className="size-4" strokeWidth={1.4} />
            <Gift className="lounge-sparkle absolute -top-1 -right-2 size-3 text-white/35" strokeWidth={1.4} />
            <Sparkles className="lounge-sparkle-delay absolute -bottom-1 -left-2 size-2.5 text-white/30" strokeWidth={1.4} />
          </div>
        </div>
      </div>
    </div>
  );
}

function WidgetCard({ widget }: { widget: WidgetSpec }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, lift: 0, active: false });

  const onMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -6, y: px * 7, lift: 5, active: true });
  }, []);

  const onLeave = useCallback(() => {
    setTilt({ x: 0, y: 0, lift: 0, active: false });
  }, []);

  return (
    <div
      className={cn(
        "lounge-widget-enter absolute",
        widget.position,
        DEPTH_CLASS[widget.depth],
      )}
      style={{ animationDelay: widget.enterDelay }}
    >
      <div className={widget.motionClass}>
        <div
          ref={cardRef}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          className={cn(
            "group relative overflow-hidden rounded-xl",
            "border border-white/[0.08] bg-white/[0.05]",
            "shadow-[0_16px_40px_-22px_rgb(0_0_0/0.9)]",
            "backdrop-blur-[18px]",
            "transition-[transform,box-shadow,border-color,background-color] duration-300 ease-brand",
            "hover:border-white/20 hover:bg-white/[0.08]",
            "hover:shadow-[0_28px_50px_-18px_rgb(0_0_0/0.95),0_0_24px_-10px_rgb(255_255_255/0.12)]",
            SIZE_CLASS[widget.size],
          )}
          style={{
            transform: `perspective(640px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateY(${-tilt.lift}px) scale(${
              widget.depth === "back" ? 0.95 : widget.depth === "mid" ? 0.97 : 1
            })`,
          }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
          />
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute -top-10 right-0 size-20 rounded-full bg-white/10 blur-2xl transition-opacity duration-300",
              tilt.active ? "opacity-100" : "opacity-50",
            )}
          />

          <div className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 flex shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-white/85 transition-transform duration-300 ease-brand group-hover:scale-110",
                widget.size === "lg" ? "size-8" : "size-7",
              )}
            >
              {widget.icon}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  "font-medium tracking-tight text-white/90",
                  widget.size === "lg" ? "text-[0.8125rem]" : "text-[0.6875rem]",
                )}
              >
                {widget.label}
              </p>
              <p
                className={cn(
                  "mt-0.5 leading-snug text-white/45",
                  widget.size === "sm" ? "text-[0.625rem]" : "text-[0.6875rem]",
                )}
              >
                {widget.value}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SoftParticles() {
  const dots = [
    { top: "18%", left: "10%", size: 1.5, delay: "0s" },
    { top: "28%", left: "78%", size: 2, delay: "1.2s" },
    { top: "58%", left: "16%", size: 1.5, delay: "2.1s" },
    { top: "72%", left: "68%", size: 2, delay: "0.6s" },
    { top: "44%", left: "88%", size: 1.5, delay: "1.8s" },
    { top: "12%", left: "46%", size: 1.5, delay: "2.7s" },
    { top: "84%", left: "38%", size: 2, delay: "0.9s" },
    { top: "64%", left: "52%", size: 1.5, delay: "3.2s" },
  ] as const;

  return (
    <>
      {dots.map((dot, index) => (
        <span
          key={index}
          className="lounge-particle absolute rounded-full bg-white/45"
          style={{
            top: dot.top,
            left: dot.left,
            width: dot.size,
            height: dot.size,
            animationDelay: dot.delay,
          }}
        />
      ))}
    </>
  );
}
