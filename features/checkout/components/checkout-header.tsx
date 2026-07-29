import Image from "next/image";
import Link from "next/link";
import { Clock3, Lock } from "lucide-react";

type CheckoutHeaderProps = {
  brandName: string;
  logoUrl?: string | null;
};

/** Checkout header — 40px, full bleed. */
export function CheckoutHeader({ brandName, logoUrl }: CheckoutHeaderProps) {
  return (
    <header className="shrink-0 border-b border-[#E5E5E5] bg-white">
      <div className="mx-auto flex h-10 w-full items-center justify-between gap-3 px-4 lg:px-6">
        <Link
          href="/"
          className="min-w-0 shrink-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={brandName}
              width={120}
              height={22}
              className="h-5 w-auto object-contain"
              unoptimized={logoUrl.startsWith("/uploads/")}
              priority
            />
          ) : (
            <span className="text-sm font-semibold tracking-tight text-text-primary">
              {brandName}
            </span>
          )}
        </Link>

        <p className="hidden items-center gap-1.5 text-xs text-[#717171] sm:inline-flex">
          <Lock className="size-3.5" strokeWidth={1.5} aria-hidden />
          Secure checkout
        </p>

        <p className="inline-flex items-center gap-1.5 text-xs text-[#717171]">
          <Clock3 className="size-3.5" strokeWidth={1.5} aria-hidden />
          <span className="hidden md:inline">14-day returns · Easy refunds</span>
          <span className="md:hidden">14-day returns</span>
        </p>
      </div>
    </header>
  );
}
