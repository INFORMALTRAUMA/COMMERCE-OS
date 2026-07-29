"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Global error boundary — friendly message to users.
 * Technical details are logged client-side; server logging happens at the source.
 */
export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[commerce-os] Unhandled application error", {
      message: error.message,
      digest: error.digest,
    });
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-page-title font-semibold text-text-primary">
        Something went wrong
      </h1>
      <p className="max-w-md text-body text-text-secondary">
        We could not complete that request. Please try again. If the problem
        continues, contact support.
      </p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
