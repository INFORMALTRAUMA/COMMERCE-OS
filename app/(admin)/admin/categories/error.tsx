"use client";

/**
 * Category route error boundary.
 */
export default function CategoryError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-start gap-4 px-4 py-8 md:px-8">
      <h1 className="text-page-title font-semibold text-text-primary">
        Something went wrong
      </h1>
      <p className="text-body text-text-secondary">
        {error.message || "Unable to load categories."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="min-h-11 rounded-lg bg-primary px-4 text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}
