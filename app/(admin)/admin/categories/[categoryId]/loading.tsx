/**
 * Edit category loading state.
 */
export default function CategoryDetailLoading() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-8 md:px-8">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-surface-muted" />
      <div className="h-72 w-full animate-pulse rounded-2xl bg-surface-muted" />
      <div className="h-48 w-full animate-pulse rounded-2xl bg-surface-muted" />
    </div>
  );
}
