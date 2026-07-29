"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

function subscribe() {
  return () => undefined;
}

/**
 * Appearance choice for shoppers.
 *
 * This replaces the icon toggle that used to sit permanently in the storefront
 * header. A shop's header should carry shopping controls; a theme switch is a
 * preference, and preferences belong where a customer goes to change them.
 *
 * Stated as three explicit choices rather than a single moon/sun button: in a
 * settings context a toggle hides both the current state and the fact that
 * "follow my device" is an option at all.
 *
 * It is deliberately outside the preferences form — the change applies at once
 * and is stored on the device, so putting it behind "Save" would imply it
 * travels with the account.
 */
export function AppearanceSetting() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const active = mounted ? (theme ?? "system") : null;

  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5 border-t border-rule pt-2.5">
        <span className="text-[0.5625rem] font-medium tracking-[0.06em] text-text-secondary uppercase">
          Appearance
        </span>
        <p className="text-[0.6875rem] text-text-secondary">
          Applies on this device only.
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {OPTIONS.map((option) => {
          const selected = active === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => setTheme(option.value)}
              className={cn(
                "h-7 rounded-md px-3 text-xs font-medium transition-colors duration-(--dur-tap) ease-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                selected
                  ? "bg-primary text-primary-foreground"
                  : "text-text-primary hover:bg-nav-hover",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
