/**
 * Global loading UI — skeleton placeholder for route transitions.
 */
export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div
        className="h-10 w-10 animate-pulse rounded-full bg-surface-muted"
        aria-label="Loading"
        role="status"
      />
    </div>
  );
}
