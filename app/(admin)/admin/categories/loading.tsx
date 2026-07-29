/**
 * Admin categories loading state.
 */
export default function CategoriesLoading() {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-8 md:px-8">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-surface-muted" />
      <div className="h-11 w-full max-w-sm animate-pulse rounded-lg bg-surface-muted" />
      <div className="h-64 w-full animate-pulse rounded-2xl bg-surface-muted" />
    </div>
  );
}
