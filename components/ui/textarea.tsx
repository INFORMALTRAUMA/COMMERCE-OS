import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-lg border border-border bg-surface px-3 py-2 text-body text-text-primary transition-colors outline-none placeholder:text-text-secondary focus-visible:border-text-primary focus-visible:ring-1 focus-visible:ring-text-primary/15 disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-50 aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error/25",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
