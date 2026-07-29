/**
 * Cart route loading — empty hero shell.
 */
export default function CartLoading() {
  return (
    <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-4 pt-3 pb-8 sm:px-6 lg:px-8">
      <div className="flex items-baseline justify-between border-b border-rule pb-2">
        <div className="h-6 w-28 animate-pulse bg-surface-muted" />
        <div className="h-3 w-36 animate-pulse bg-surface-muted" />
      </div>
      <div className="flex flex-col items-center gap-3 border-t border-rule py-14">
        <div className="size-12 animate-pulse rounded-full bg-surface-muted" />
        <div className="h-6 w-48 animate-pulse bg-surface-muted" />
        <div className="h-3 w-72 animate-pulse bg-surface-muted" />
        <div className="mt-2 flex gap-2">
          <div className="h-9 w-36 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-9 w-36 animate-pulse rounded-md bg-surface-muted" />
        </div>
      </div>
    </div>
  );
}
