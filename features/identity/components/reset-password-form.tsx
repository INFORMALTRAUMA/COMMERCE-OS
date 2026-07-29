"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AuthCard } from "@/features/identity/components/auth-card";
import {
  PasswordStrengthIndicator,
  scorePassword,
} from "@/features/identity/components/password-strength";
import { appConfig } from "@/config/app.config";
import { resetPassword } from "@/lib/auth/client";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const tokenError = searchParams.get("error");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(
    tokenError ? "This reset link is invalid or expired." : null,
  );
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError("Missing reset token. Request a new link.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (scorePassword(password).score < 2) {
      setError("Choose a stronger password.");
      return;
    }

    startTransition(async () => {
      const { error: resetError } = await resetPassword({
        newPassword: password,
        token,
      });

      if (resetError) {
        setError(resetError.message || "Could not reset password.");
        return;
      }

      router.push(appConfig.auth.signInUrl);
      router.refresh();
    });
  }

  return (
    <AuthCard
      title="Choose a new password"
      description="Make it strong — at least 8 characters."
      footer={
        <Link
          href={appConfig.auth.signInUrl}
          className="font-medium text-text-primary underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <Field label="New password" htmlFor="password" required>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="min-h-11"
            required
            minLength={8}
          />
          <PasswordStrengthIndicator password={password} />
        </Field>

        <Field label="Confirm password" htmlFor="confirmPassword" required>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="min-h-11"
            required
            minLength={8}
          />
        </Field>

        {error ? (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-body text-destructive"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          className="min-h-11 w-full"
          disabled={pending || !token}
        >
          {pending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Updating…
            </>
          ) : (
            "Update password"
          )}
        </Button>
      </form>
    </AuthCard>
  );
}
