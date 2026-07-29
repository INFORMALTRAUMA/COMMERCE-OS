"use client";

import {
  Heart,
  Lock,
  Package,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  UserRound,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { appConfig } from "@/config/app.config";
import { cn } from "@/lib/utils";

const BENEFITS: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Wishlist",
    description: "Save favourites across devices.",
    icon: Heart,
  },
  {
    title: "Orders",
    description: "Track every purchase in one place.",
    icon: Package,
  },
  {
    title: "Rewards",
    description: "Earn member perks as you shop.",
    icon: Star,
  },
  {
    title: "Faster checkout",
    description: "Saved details, fewer steps.",
    icon: Zap,
  },
  {
    title: "Early access",
    description: "Be first to new arrivals.",
    icon: Sparkles,
  },
];

const TRUST = [
  { label: "Better Auth", icon: Lock },
  { label: "Encrypted", icon: Shield },
  { label: "Google OAuth", icon: UserRound },
  { label: "Secure checkout", icon: ShoppingBag },
] as const;

/**
 * Sign-up brand plane — same design system as sign-in, different message:
 * “Here’s everything you’ll unlock.”
 */
export function SignUpAssistant() {
  return (
    <aside
      className="relative hidden min-h-dvh overflow-hidden bg-[#121110] text-white lg:flex lg:flex-col lg:border-r lg:border-white/[0.08]"
      aria-label="Member benefits"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgb(255_255_255/0.09),transparent_55%),radial-gradient(ellipse_55%_45%_at_20%_70%,rgb(255_255_255/0.05),transparent_50%),radial-gradient(ellipse_45%_40%_at_85%_55%,rgb(255_255_255/0.04),transparent_48%),linear-gradient(180deg,rgb(22_20_19)_0%,rgb(16_14_13)_55%,rgb(10_9_8)_100%)]" />
        <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:40px_40px]" />
        <div className="lounge-grain absolute inset-0 opacity-[0.045]" />
        <div className="lounge-vignette absolute inset-0" />
        <div className="lounge-drift-a absolute top-[16%] left-[10%] size-48 rounded-full bg-white/[0.05] blur-3xl" />
        <div className="lounge-drift-b absolute right-[8%] bottom-[20%] size-52 rounded-full bg-white/[0.035] blur-3xl" />
      </div>

      <div className="relative z-10 flex h-full flex-col px-10 py-10 xl:px-14 xl:py-12">
        <p className="text-[0.6875rem] font-medium tracking-[0.2em] text-white/45 uppercase auth-enter">
          {appConfig.name}
        </p>

        <div
          className="mt-10 max-w-md space-y-3.5 auth-enter"
          style={{ animationDelay: "50ms" }}
        >
          <p className="text-[0.625rem] font-medium tracking-[0.14em] text-white/40 uppercase">
            Member benefits
          </p>
          <h2 className="text-[clamp(2.25rem,4vw,3.15rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-white">
            Here&apos;s everything
            <br />
            you&apos;ll unlock.
          </h2>
          <p className="max-w-[19rem] text-[0.9375rem] leading-relaxed text-white/50">
            Join once. Shop with less friction — wishlist, orders, and rewards
            stay with you.
          </p>
        </div>

        <ul
          className="mt-10 grid max-w-lg grid-cols-1 gap-2.5 sm:grid-cols-2"
          aria-label="Member benefits"
        >
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <li
                key={benefit.title}
                className={cn(
                  "lounge-widget-enter",
                  index === 4 && "sm:col-span-2",
                )}
                style={{ animationDelay: `${180 + index * 90}ms` }}
              >
                <div
                  className={cn(
                    "group h-full rounded-xl border border-white/[0.08] bg-white/[0.05]",
                    "px-3.5 py-3 shadow-[0_16px_40px_-22px_rgb(0_0_0/0.9)]",
                    "backdrop-blur-[18px]",
                    "transition-[transform,box-shadow,border-color,background-color] duration-300 ease-brand",
                    "hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.08]",
                    "hover:shadow-[0_24px_44px_-18px_rgb(0_0_0/0.95),0_0_20px_-12px_rgb(255_255_255/0.1)]",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-white/85 transition-transform duration-300 ease-brand group-hover:scale-110">
                      <Icon className="size-3.5" strokeWidth={1.5} aria-hidden />
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <p className="text-[0.8125rem] font-medium tracking-tight text-white/90">
                        {benefit.title}
                      </p>
                      <p className="mt-0.5 text-[0.6875rem] leading-snug text-white/45">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-auto pt-8">
          <ul
            className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/[0.06] pt-3 auth-enter"
            style={{ animationDelay: "200ms" }}
            aria-label="Trust"
          >
            {TRUST.map(({ label, icon: Icon }) => (
              <li
                key={label}
                className="flex items-center gap-1 text-[0.5625rem] tracking-wide text-white/40"
              >
                <Icon
                  className="size-2.5 opacity-70"
                  strokeWidth={1.5}
                  aria-hidden
                />
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
