"use client";

import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Mobile-only back control for the PDP — sits above the breadcrumb trail.
 */
export function PdpBackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined" && window.history.length > 1) {
          router.back();
          return;
        }
        router.push("/products");
      }}
      className="mb-2 inline-flex min-h-11 items-center gap-1 text-[0.875rem] font-medium text-text-primary transition-opacity duration-(--dur-tap) ease-brand hover:opacity-70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden"
    >
      <ChevronLeft className="size-5" strokeWidth={1.75} aria-hidden />
      Back
    </button>
  );
}
