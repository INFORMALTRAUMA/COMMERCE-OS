import Link from "next/link";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Rule — the signature of the system.
 *
 * Every band is introduced by one hairline with a small uppercase label sitting
 * on it, like a department sign or a museum wall label. This replaces the
 * bordered section header entirely: no box, no shadow, no card.
 *
 * `title` is optional. A rule with only a label is a quiet divider; a rule with
 * a title is a section opening.
 */
type RuleProps = {
  label: string;
  title?: string;
  /** Heading level for `title`. Bands below a page h1 should use 2. */
  headingLevel?: 2 | 3;
  action?: { label: string; href: string };
  className?: string;
};

function Rule({
  label,
  title,
  headingLevel = 2,
  action,
  className,
}: RuleProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="border-rule flex items-baseline justify-between gap-4 border-t pt-3">
        <span className="text-eyebrow text-text-secondary uppercase">
          {label}
        </span>
        {action ? (
          <Link
            href={action.href}
            className="text-caption text-text-secondary ease-brand hover:text-text-primary focus-visible:ring-ring underline-offset-4 transition-colors duration-(--dur-tap) hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            {action.label}
          </Link>
        ) : null}
      </div>
      {title ? (
        <Heading className="font-display text-section-title text-text-primary font-semibold text-balance">
          {title}
        </Heading>
      ) : null}
    </div>
  );
}

export { Rule };
