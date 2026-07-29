import Image from "next/image";
import Link from "next/link";

import type { CustomerProfileView } from "@/features/customers/types";

/**
 * Compact identity strip — name once, edit lives on /account/profile.
 */
type IdentityHeaderProps = {
  profile: CustomerProfileView;
};

export function IdentityHeader({ profile }: IdentityHeaderProps) {
  const displayName =
    [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
    profile.email ||
    "Your account";

  const initials =
    [profile.firstName?.[0], profile.lastName?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() ||
    profile.email?.[0]?.toUpperCase() ||
    "?";

  return (
    <div className="flex min-w-0 items-center gap-2">
      <div
        className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted text-[0.625rem] font-medium text-text-primary"
        aria-hidden
      >
        {profile.imageUrl ? (
          <Image
            src={profile.imageUrl}
            alt=""
            width={28}
            height={28}
            className="size-full object-cover"
            unoptimized
          />
        ) : (
          initials
        )}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
          <p className="truncate text-sm font-semibold tracking-tight text-text-primary">
            {displayName}
          </p>
          <Link
            href="/account/profile"
            className="text-[0.625rem] text-text-secondary underline-offset-2 transition-colors duration-(--dur-tap) ease-brand hover:text-text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Edit
          </Link>
        </div>
        {profile.email ? (
          <p className="truncate text-[0.625rem] text-text-secondary">
            {profile.email}
          </p>
        ) : null}
      </div>
    </div>
  );
}
