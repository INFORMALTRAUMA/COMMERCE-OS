"use client";

import { Check } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { appConfig } from "@/config/app.config";
import { GoogleSignInButton } from "@/features/identity/components/google-sign-in-button";

type SaveForLaterDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Persist locally without an account. */
  onSaveLocally: () => void;
  callbackUrl?: string;
};

/**
 * Soft prompt when a guest saves something — convenience, not a wall.
 */
export function SaveForLaterDialog({
  open,
  onOpenChange,
  onSaveLocally,
  callbackUrl = "/wishlist",
}: SaveForLaterDialogProps) {
  const signInHref = `${appConfig.auth.signInUrl}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  const signUpHref = `${appConfig.auth.signUpUrl}?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-md">
        <div className="space-y-2 border-b border-border px-5 py-5 sm:px-6">
          <DialogTitle className="text-[1.25rem] font-semibold tracking-tight text-text-primary">
            Save this for later
          </DialogTitle>
          <DialogDescription className="text-caption text-text-secondary">
            Keep browsing freely. An account just makes saved pieces easier to
            find again.
          </DialogDescription>
        </div>

        <div className="space-y-4 px-5 py-5 sm:px-6">
          <ul className="space-y-1.5">
            {[
              "Come back to it on any device",
              "Notice when something returns",
              "Build a quieter shortlist than the bag",
            ].map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-caption text-text-secondary"
              >
                <Check
                  className="mt-0.5 size-3.5 shrink-0 text-text-primary"
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2">
            <GoogleSignInButton
              callbackURL={callbackUrl}
              alwaysShow
              className="min-h-11 w-full rounded-xl"
            />
            <Button asChild variant="outline" className="min-h-11 w-full rounded-xl">
              <Link href={signUpHref}>Continue with email</Link>
            </Button>
            <Button asChild variant="ghost" className="min-h-11 w-full rounded-xl">
              <Link href={signInHref}>Already have an account? Sign in</Link>
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full rounded-xl"
            onClick={() => {
              onSaveLocally();
              onOpenChange(false);
            }}
          >
            Save on this device only
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
