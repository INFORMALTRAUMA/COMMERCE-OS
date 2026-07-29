"use client";

import { cn } from "@/lib/utils";

export type PasswordStrength = {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
};

export type PasswordRule = {
  id: string;
  label: string;
  met: boolean;
};

export function getPasswordRules(password: string): PasswordRule[] {
  return [
    {
      id: "length",
      label: "8 characters",
      met: password.length >= 8,
    },
    {
      id: "upper",
      label: "Uppercase",
      met: /[A-Z]/.test(password),
    },
    {
      id: "number",
      label: "Number",
      met: /\d/.test(password),
    },
    {
      id: "special",
      label: "Special",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];
}

export function passwordMeetsRequirements(password: string): boolean {
  return getPasswordRules(password).every((rule) => rule.met);
}

export function scorePassword(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: "" };
  }

  const met = getPasswordRules(password).filter((rule) => rule.met).length;
  const score = Math.min(4, met) as PasswordStrength["score"];
  const labels = ["", "Weak", "Fair", "Good", "Strong"] as const;

  return { score, label: labels[score] };
}

export function PasswordStrengthIndicator({
  password,
  compact = false,
}: {
  password: string;
  compact?: boolean;
}) {
  const { score, label } = scorePassword(password);

  if (!password) {
    return null;
  }

  return (
    <div
      className={cn(compact ? "space-y-1 pt-0.5" : "space-y-2")}
      aria-live="polite"
    >
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, index) => (
          <span
            key={index}
            className={cn(
              "flex-1 rounded-full transition-colors duration-300",
              compact ? "h-0.5" : "h-1",
              index < score
                ? score <= 1
                  ? "bg-error"
                  : score === 2
                    ? "bg-warning"
                    : "bg-success"
                : "bg-surface-muted",
            )}
          />
        ))}
      </div>
      {!compact ? (
        <p className="text-caption text-text-secondary">{label}</p>
      ) : (
        <p className="sr-only">{label}</p>
      )}
    </div>
  );
}

/**
 * Modern password requirement pills — live status as the user types.
 */
export function PasswordRequirements({
  password,
  className,
  id,
  compact = false,
}: {
  password: string;
  className?: string;
  id?: string;
  compact?: boolean;
}) {
  const rules = getPasswordRules(password);
  const active = password.length > 0;

  return (
    <ul
      id={id}
      className={cn(
        "flex flex-wrap gap-1.5",
        compact ? "pt-1" : "pt-1.5",
        className,
      )}
      aria-label="Password requirements"
      aria-live="polite"
    >
      {rules.map((rule) => {
        const met = rule.met && active;
        return (
          <li key={rule.id}>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5",
                "text-[0.625rem] font-medium tracking-wide transition-colors duration-(--dur-move) ease-brand",
                met
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-border/80 bg-surface-muted/60 text-text-secondary",
              )}
            >
              <span aria-hidden className={cn(met ? "opacity-100" : "opacity-40")}>
                {met ? "✓" : "·"}
              </span>
              <span>
                <span className="sr-only">
                  {met ? "Met: " : "Required: "}
                </span>
                {rule.label}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
