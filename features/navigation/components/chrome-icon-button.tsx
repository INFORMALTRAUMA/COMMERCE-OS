"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ChromeIconButtonProps = {
  label: string;
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  /** Optional trailing mark (e.g. cart count) — rendered beside the icon. */
  mark?: ReactNode;
  className?: string;
  "aria-expanded"?: boolean;
  "aria-haspopup"?: boolean | "dialog" | "menu" | "true" | "false";
};

/**
 * Header chrome control — compact, quiet, intentional.
 *
 * 40px hit target, hairline active indicator, no heavy badge chrome.
 */
export function ChromeIconButton({
  label,
  icon: Icon,
  href,
  onClick,
  active = false,
  mark,
  className,
  ...aria
}: ChromeIconButtonProps) {
  const classes = cn(
    "group/chrome relative inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-text-secondary transition-[color,background-color] duration-(--dur-move) ease-brand",
    "hover:bg-nav-hover hover:text-text-primary",
    "focus-visible:bg-nav-hover focus-visible:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
    active && "bg-nav-hover text-text-primary",
    className,
  );

  const content = (
    <>
      <Icon
        className="size-[1.125rem] shrink-0"
        strokeWidth={1.5}
        aria-hidden
      />
      {mark}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-2.5 bottom-1 h-px origin-center scale-x-0 bg-text-primary transition-transform duration-(--dur-move) ease-brand",
          "group-hover/chrome:scale-x-100 group-focus-visible/chrome:scale-x-100",
          active && "scale-x-100",
        )}
      />
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        className={classes}
        {...aria}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={classes}
      {...aria}
    >
      {content}
    </button>
  );
}
