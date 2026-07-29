"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { appConfig } from "@/config/app.config";
import {
  AuthSplitShell,
  authInputClassName,
  authStaggerDelay,
} from "@/features/identity/components/auth-split-shell";
import { GoogleSignInButton } from "@/features/identity/components/google-sign-in-button";
import {
  PasswordRequirements,
  passwordMeetsRequirements,
} from "@/features/identity/components/password-strength";
import { SignUpAssistant } from "@/features/identity/components/sign-up-assistant";
import { signUp } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

const fieldLabelClass =
  "text-[0.6875rem] font-medium text-text-secondary";

/**
 * Premium split-screen sign-up — dense enough to fit one viewport, no scroll.
 * Auth logic unchanged.
 */
export function SignUpForm() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  function markTouched(field: string) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  const emailInvalid =
    touched.email &&
    email.trim().length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const confirmInvalid =
    touched.confirmPassword &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;
  const passwordInvalid =
    touched.password &&
    password.length > 0 &&
    !passwordMeetsRequirements(password);

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (!firstName.trim() || !lastName.trim()) {
      setError("Enter your first and last name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email.");
      return;
    }
    if (!passwordMeetsRequirements(password)) {
      setError("Password must meet all requirements.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setError("Accept the terms to continue.");
      return;
    }

    const name = `${firstName.trim()} ${lastName.trim()}`.trim();

    startTransition(async () => {
      const { error: signUpError } = await signUp.email({
        email: email.trim(),
        password,
        name,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        callbackURL: appConfig.auth.afterSignUpUrl,
      });

      if (signUpError) {
        setError(signUpError.message || "Could not create your account.");
        return;
      }

      setSuccess(true);
      router.push(
        `/sign-in?callbackUrl=${encodeURIComponent(appConfig.auth.afterSignUpUrl)}&verify=1`,
      );
      router.refresh();
    });
  }

  return (
    <AuthSplitShell
      compact
      stagger
      title="Create your account"
      description="A few details and you are ready."
      editorial={<SignUpAssistant />}
    >
      <div className="space-y-2.5">
        <div className="auth-enter" style={authStaggerDelay(2)}>
          <GoogleSignInButton
            callbackURL={appConfig.auth.afterSignUpUrl}
            alwaysShow
            label="Continue with Google"
            className={cn(
              "h-9 min-h-9 rounded-xl border-border/80 bg-surface text-caption",
              "shadow-[0_1px_2px_rgb(28_25_23/0.04)]",
              "transition-[transform,box-shadow,background-color,border-color] duration-300 ease-brand",
              "hover:-translate-y-px hover:border-border hover:bg-surface-muted/50",
              "hover:shadow-[0_6px_16px_-10px_rgb(28_25_23/0.28)]",
              "active:translate-y-0",
            )}
          />
        </div>

        <div
          className="relative auth-enter"
          style={authStaggerDelay(3)}
          role="separator"
          aria-label="or"
        >
          <div className="absolute inset-0 flex items-center" aria-hidden>
            <span className="w-full border-t border-border/80" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-background px-2.5 text-[0.6875rem] tracking-wide text-text-secondary">
              or email
            </span>
          </div>
        </div>

        <form className="space-y-2.5" onSubmit={onSubmit} noValidate>
          <div className="space-y-2 auth-enter" style={authStaggerDelay(4)}>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="firstName" className={fieldLabelClass}>
                  First name
                </Label>
                <Input
                  id="firstName"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  onFocus={() => setFocused("firstName")}
                  onBlur={() => {
                    setFocused(null);
                    markTouched("firstName");
                  }}
                  placeholder="Ananya"
                  className={authInputClassName(
                    focused === "firstName",
                    true,
                    touched.firstName && !firstName.trim(),
                  )}
                  required
                  aria-invalid={
                    touched.firstName && !firstName.trim() ? true : undefined
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="lastName" className={fieldLabelClass}>
                  Last name
                </Label>
                <Input
                  id="lastName"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  onFocus={() => setFocused("lastName")}
                  onBlur={() => {
                    setFocused(null);
                    markTouched("lastName");
                  }}
                  placeholder="Mehta"
                  className={authInputClassName(
                    focused === "lastName",
                    true,
                    touched.lastName && !lastName.trim(),
                  )}
                  required
                  aria-invalid={
                    touched.lastName && !lastName.trim() ? true : undefined
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="email" className={fieldLabelClass}>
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
                onBlur={() => {
                  setFocused(null);
                  markTouched("email");
                }}
                placeholder="you@company.com"
                className={authInputClassName(
                  focused === "email",
                  true,
                  emailInvalid,
                )}
                required
                aria-invalid={emailInvalid || undefined}
              />
            </div>

            <div className="space-y-2">
              <div className="space-y-1">
                <Label htmlFor="password" className={fieldLabelClass}>
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    onFocus={() => setFocused("password")}
                    onBlur={() => {
                      setFocused(null);
                      markTouched("password");
                    }}
                    placeholder="Strong password"
                    className={cn(
                      authInputClassName(
                        focused === "password",
                        true,
                        passwordInvalid,
                      ),
                      "pr-10",
                    )}
                    required
                    minLength={8}
                    aria-invalid={passwordInvalid || undefined}
                    aria-describedby="password-requirements"
                  />
                  <button
                    type="button"
                    className="absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary transition-colors duration-(--dur-tap) hover:bg-surface-muted hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="size-3.5" aria-hidden />
                    ) : (
                      <Eye className="size-3.5" aria-hidden />
                    )}
                  </button>
                </div>
                <PasswordRequirements
                  password={password}
                  id="password-requirements"
                  compact
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="confirmPassword" className={fieldLabelClass}>
                  Confirm password
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    onFocus={() => setFocused("confirmPassword")}
                    onBlur={() => {
                      setFocused(null);
                      markTouched("confirmPassword");
                    }}
                    placeholder="Repeat password"
                    className={cn(
                      authInputClassName(
                        focused === "confirmPassword",
                        true,
                        confirmInvalid,
                      ),
                      "pr-10",
                    )}
                    required
                    minLength={8}
                    aria-invalid={confirmInvalid || undefined}
                  />
                  <button
                    type="button"
                    className="absolute top-1/2 right-1 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary transition-colors duration-(--dur-tap) hover:bg-surface-muted hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    onClick={() => setShowConfirm((value) => !value)}
                    aria-label={
                      showConfirm
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirm ? (
                      <EyeOff className="size-3.5" aria-hidden />
                    ) : (
                      <Eye className="size-3.5" aria-hidden />
                    )}
                  </button>
                </div>
                {confirmInvalid ? (
                  <p className="text-[0.625rem] text-error" role="status">
                    Passwords do not match
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="terms"
                checked={acceptedTerms}
                onCheckedChange={(value) => setAcceptedTerms(value === true)}
                aria-describedby="terms-label"
              />
              <Label
                id="terms-label"
                htmlFor="terms"
                className="text-[0.6875rem] font-normal leading-snug text-text-secondary"
              >
                I agree to the{" "}
                <Link
                  href="/terms"
                  className="font-semibold text-text-primary underline-offset-2 transition-colors hover:underline"
                  onClick={(event) => event.stopPropagation()}
                >
                  Terms
                </Link>{" "}
                and{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-text-primary underline-offset-2 transition-colors hover:underline"
                  onClick={(event) => event.stopPropagation()}
                >
                  Privacy Policy
                </Link>
              </Label>
            </div>

            {error ? (
              <p
                role="alert"
                className="animate-in fade-in slide-in-from-top-1 rounded-lg bg-error/10 px-2.5 py-1.5 text-[0.6875rem] text-error duration-200"
              >
                {error}
              </p>
            ) : null}

            {success ? (
              <p
                role="status"
                className="animate-in fade-in zoom-in-95 rounded-lg bg-success/10 px-2.5 py-1.5 text-[0.6875rem] text-success duration-300"
              >
                Account created — check your email…
              </p>
            ) : null}
          </div>

          <div className="auth-enter" style={authStaggerDelay(5)}>
            <Button
              type="submit"
              className={cn(
                "h-9 min-h-9 w-full rounded-xl text-caption font-medium",
                "shadow-[0_1px_2px_rgb(28_25_23/0.08)]",
                "transition-[transform,box-shadow,background-color] duration-300 ease-brand",
                "hover:-translate-y-px hover:shadow-[0_10px_22px_-12px_rgb(28_25_23/0.5)]",
                "active:translate-y-0",
              )}
              disabled={pending || success}
            >
              {pending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  Creating account…
                </>
              ) : success ? (
                "Almost there"
              ) : (
                "Create Account →"
              )}
            </Button>
          </div>
        </form>

        <p
          className="text-center text-[0.6875rem] text-text-secondary auth-enter"
          style={authStaggerDelay(6)}
        >
          Already have an account?{" "}
          <Link
            href={appConfig.auth.signInUrl}
            className="group relative inline font-semibold text-text-primary"
          >
            <span className="relative">
              Sign in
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
