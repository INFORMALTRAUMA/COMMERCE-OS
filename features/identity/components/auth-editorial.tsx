import type { ReactNode } from "react";

import { appConfig } from "@/config/app.config";
import { cn } from "@/lib/utils";

type AuthEditorialProps = {
  headline: ReactNode;
  description: string;
  cue?: string;
  benefits?: readonly string[];
  footer?: string;
};

/**
 * Shared desktop brand plane for premium auth pages.
 */
export function AuthEditorial({
  headline,
  description,
  cue,
  benefits,
  footer = "Secure session · Encrypted credentials",
}: AuthEditorialProps) {
  return (
    <aside
      className="relative hidden overflow-hidden bg-text-primary text-primary-foreground lg:flex lg:flex-col"
      aria-label="Brand"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_65%_at_18%_18%,rgb(255_255_255/0.16),transparent_55%),radial-gradient(ellipse_70%_55%_at_88%_78%,rgb(255_255_255/0.07),transparent_52%),linear-gradient(165deg,rgb(28_25_23)_0%,rgb(41_37_36)_48%,rgb(28_25_23)_100%)]" />
        <div className="signin-orb signin-orb-a absolute -top-24 -left-16 size-[28rem] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.13),transparent_68%)] blur-[1px]" />
        <div className="signin-orb signin-orb-b absolute top-1/3 -right-20 size-[22rem] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.09),transparent_70%)]" />
        <div className="signin-orb signin-orb-c absolute -bottom-28 left-1/4 size-[24rem] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.07),transparent_68%)]" />
        <div className="signin-glow absolute top-[18%] left-[12%] size-[18rem] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.1),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.045] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgb(0_0_0/0.18)_100%)]" />
      </div>

      <div
        className={cn(
          "relative z-10 flex h-full flex-col justify-between",
          benefits ? "p-8 xl:p-10" : "p-10 xl:p-14",
        )}
      >
        <div className="auth-enter">
          <p className="text-caption font-medium tracking-[0.2em] text-white/55 uppercase">
            {appConfig.name}
          </p>
        </div>

        <div
          className={cn(
            "max-w-lg auth-enter",
            benefits ? "space-y-4" : "space-y-7",
          )}
          style={{ animationDelay: "80ms" }}
        >
          <h2
            className={cn(
              "font-semibold leading-[1.05] tracking-[-0.035em] text-white",
              benefits
                ? "text-[clamp(2rem,3.8vw,2.75rem)]"
                : "text-[clamp(2.5rem,4.5vw,3.75rem)]",
            )}
          >
            {headline}
          </h2>
          <p
            className={cn(
              "max-w-md text-white/65",
              benefits
                ? "text-[0.9375rem] leading-snug"
                : "text-[1.0625rem] leading-relaxed",
            )}
          >
            {description}
          </p>

          {benefits && benefits.length > 0 ? (
            <ul
              className="grid grid-cols-1 gap-y-1.5 pt-0.5 sm:grid-cols-2 sm:gap-x-4"
              aria-label="Account benefits"
            >
              {benefits.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-[0.8125rem] leading-snug text-white/72"
                >
                  <span
                    className="inline-flex size-3.5 shrink-0 items-center justify-center text-white/55"
                    aria-hidden
                  >
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {cue ? (
            <div className="flex items-center gap-3 pt-1">
              <span className="h-px w-8 bg-white/35" aria-hidden />
              <span className="text-caption tracking-[0.08em] text-white/45 uppercase">
                {cue}
              </span>
            </div>
          ) : null}
        </div>

        <p
          className="text-[0.6875rem] tracking-wide text-white/40 auth-enter"
          style={{ animationDelay: "160ms" }}
        >
          {footer}
        </p>
      </div>
    </aside>
  );
}
