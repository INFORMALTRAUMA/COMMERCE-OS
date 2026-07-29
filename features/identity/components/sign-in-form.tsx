"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { appConfig } from "@/config/app.config";
import { SignInAssistant } from "@/features/identity/components/sign-in-assistant";
import {
  AuthSplitShell,
  authInputClassName,
  authStaggerDelay,
} from "@/features/identity/components/auth-split-shell";
import { GoogleSignInButton } from "@/features/identity/components/google-sign-in-button";
import {
  resolveSignInContext,
  resolveSoftContinueHref,
} from "@/features/identity/lib/sign-in-context";
import { signIn } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

/**
 * Sign-in — shopping-assistant brand plane + polished credentials form.
 * Auth logic is unchanged; context copy is presentation-only.
 */
export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackURL =
    searchParams.get("callbackUrl") || appConfig.auth.afterSignInUrl;

  const context = useMemo(
    () => resolveSignInContext(callbackURL),
    [callbackURL],
  );
  const softContinueHref = useMemo(
    () => resolveSoftContinueHref(context.kind, callbackURL),
    [callbackURL, context.kind],
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [focused, setFocused] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const info =
    searchParams.get("verify") === "1"
      ? "Check your email to verify your account, then sign in."
      : null;
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    startTransition(async () => {
      const { error: signInError } = await signIn.email({
        email: email.trim(),
        password,
        rememberMe,
        callbackURL,
      });

      if (signInError) {
        if (signInError.status === 403) {
          setError("Verify your email before signing in. Check your inbox.");
          return;
        }
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      setSuccess(true);
      router.push(callbackURL);
      router.refresh();
    });
  }

  return (
    <AuthSplitShell
      stagger
      title={context.formTitle}
      description={context.formDescription}
      editorial={
        <SignInAssistant
          context={context}
          continueHref={softContinueHref}
          callbackUrl={callbackURL}
        />
      }
    >
      <div className="space-y-5">
        <div className="auth-enter" style={authStaggerDelay(2)}>
          <GoogleSignInButton
            callbackURL={callbackURL}
            alwaysShow
            className={cn(
              "min-h-12 rounded-2xl border-border/80 bg-surface",
              "shadow-[0_1px_2px_rgb(28_25_23/0.04),0_1px_0_rgb(28_25_23/0.03)]",
              "transition-[transform,box-shadow,background-color,border-color] duration-300 ease-brand",
              "hover:-translate-y-0.5 hover:border-border hover:bg-surface-muted/50",
              "hover:shadow-[0_8px_20px_-10px_rgb(28_25_23/0.28)]",
              "active:translate-y-0",
            )}
          />
        </div>

        <div
          className="relative py-0.5 auth-enter"
          style={authStaggerDelay(3)}
          role="separator"
          aria-label="or"
        >
          <div className="absolute inset-0 flex items-center" aria-hidden>
            <span className="w-full border-t border-border/80" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-background px-3 text-caption tracking-wide text-text-secondary">
              or continue with email
            </span>
          </div>
        </div>

        <form
          className="space-y-4 auth-enter"
          style={authStaggerDelay(4)}
          onSubmit={onSubmit}
          noValidate
        >
          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="text-caption font-medium text-text-secondary"
            >
              Email
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onFocus={() => setFocused("email")}
              onBlur={() => setFocused(null)}
              placeholder="you@company.com"
              className={authInputClassName(focused === "email")}
              required
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={error ? "signin-error" : undefined}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <Label
                htmlFor="password"
                className="text-caption font-medium text-text-secondary"
              >
                Password
              </Label>
              <Link
                href="/forgot-password"
                className="text-caption text-text-secondary underline-offset-4 transition-colors duration-(--dur-tap) hover:text-text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                onFocus={() => setFocused("password")}
                onBlur={() => setFocused(null)}
                placeholder="••••••••"
                className={cn(
                  authInputClassName(focused === "password"),
                  "pr-12",
                )}
                required
                minLength={8}
              />
              <button
                type="button"
                className="absolute top-1/2 right-2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-xl text-text-secondary transition-colors duration-(--dur-tap) hover:bg-surface-muted hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden />
                ) : (
                  <Eye className="size-4" aria-hidden />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Checkbox
              id="rememberMe"
              checked={rememberMe}
              onCheckedChange={(value) => setRememberMe(value === true)}
            />
            <Label
              htmlFor="rememberMe"
              className="text-caption font-normal text-text-secondary"
            >
              Remember me
            </Label>
          </div>

          {info ? (
            <p
              role="status"
              className="rounded-xl bg-surface-muted px-3.5 py-2.5 text-caption text-text-secondary"
            >
              {info}
            </p>
          ) : null}

          {error ? (
            <p
              id="signin-error"
              role="alert"
              className="animate-in fade-in slide-in-from-top-1 rounded-xl bg-error/10 px-3.5 py-2.5 text-caption text-error duration-200"
            >
              {error}
            </p>
          ) : null}

          {success ? (
            <p
              role="status"
              className="animate-in fade-in zoom-in-95 rounded-xl bg-success/10 px-3.5 py-2.5 text-caption text-success duration-300"
            >
              Signed in — redirecting…
            </p>
          ) : null}

          <div className="auth-enter pt-0.5" style={authStaggerDelay(5)}>
            <Button
              type="submit"
              className={cn(
                "min-h-12 w-full rounded-2xl text-[0.9375rem] font-medium",
                "shadow-[0_1px_2px_rgb(28_25_23/0.08)]",
                "transition-[transform,box-shadow,background-color] duration-300 ease-brand",
                "hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgb(28_25_23/0.5)]",
                "active:translate-y-0 active:shadow-[0_1px_2px_rgb(28_25_23/0.08)]",
              )}
              disabled={pending || success}
            >
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Signing in…
                </>
              ) : success ? (
                "Welcome back"
              ) : (
                "Sign in →"
              )}
            </Button>
          </div>
        </form>

        <p
          className="text-center text-caption text-text-secondary auth-enter"
          style={authStaggerDelay(6)}
        >
          New here?{" "}
          <Link
            href={`${appConfig.auth.signUpUrl}?callbackUrl=${encodeURIComponent(callbackURL)}`}
            className="group relative inline font-semibold text-text-primary"
          >
            <span className="relative">
              Create an account
              <span
                aria-hidden
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-text-primary transition-transform duration-300 ease-brand group-hover:scale-x-100"
              />
            </span>
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
