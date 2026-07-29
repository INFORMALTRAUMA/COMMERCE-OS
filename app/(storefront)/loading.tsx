/**
 * Storefront loading state.
 */
export default function StorefrontLoading() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div
        className="h-10 w-40 animate-pulse rounded-xl bg-surface-muted"
        aria-label="Loading storefront"
        role="status"
      />
    </div>
  );
}
