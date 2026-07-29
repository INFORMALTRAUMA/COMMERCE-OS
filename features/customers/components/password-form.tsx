"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { changePassword, useSession } from "@/lib/auth/client";

const accountInputClass =
  "h-7 rounded-[0.25rem] border-border bg-surface px-2 py-0 text-xs leading-none";

/**
 * Password change via Better Auth — never stored in application tables as plaintext.
 */
export function PasswordForm() {
  const { data: session, isPending: sessionPending } = useSession();
  const [pending, startTransition] = useTransition();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!session?.user) {
      toast.error("Sign in required");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Use at least 8 characters");
      return;
    }

    startTransition(async () => {
      const { error } = await changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        toast.error(error.message || "Could not update password");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password updated");
    });
  }

  if (sessionPending) {
    return (
      <p className="text-xs text-text-secondary">Loading security settings…</p>
    );
  }

  if (!session?.user) {
    return (
      <p className="text-xs text-text-secondary">
        Sign in again to manage your password.
      </p>
    );
  }

  return (
    <form
      className="max-w-md space-y-2 border-t border-rule pt-2.5"
      onSubmit={onSubmit}
      noValidate
    >
      <p className="text-[0.6875rem] text-text-secondary">
        Choose a strong password. Changing it signs out other active sessions.
      </p>

      <Field
        label="Current password"
        htmlFor="currentPassword"
        compact
        required
      >
        <Input
          id="currentPassword"
          type="password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          size="sm"
          className={accountInputClass}
          required
          autoComplete="current-password"
        />
      </Field>

      <Field label="New password" htmlFor="newPassword" compact required>
        <Input
          id="newPassword"
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          size="sm"
          className={accountInputClass}
          required
          autoComplete="new-password"
          minLength={8}
        />
      </Field>

      <Field
        label="Confirm new password"
        htmlFor="confirmPassword"
        compact
        required
      >
        <Input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          size="sm"
          className={accountInputClass}
          required
          autoComplete="new-password"
          minLength={8}
        />
      </Field>

      <Button
        type="submit"
        size="sm"
        className="h-7 w-full text-xs sm:w-auto"
        disabled={pending}
      >
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
