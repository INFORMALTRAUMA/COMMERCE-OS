"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { updateProfileAction } from "@/features/customers/api";
import type { CustomerProfileView } from "@/features/customers/types";

const accountInputClass =
  "h-7 rounded-[0.25rem] border-border bg-surface px-2 py-0 text-xs leading-none";

type ProfileFormProps = {
  profile: CustomerProfileView;
};

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [firstName, setFirstName] = useState(profile.firstName ?? "");
  const [lastName, setLastName] = useState(profile.lastName ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateProfileAction({
        firstName,
        lastName,
        phone,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Profile updated");
      router.refresh();
    });
  }

  return (
    <form className="max-w-md space-y-2" onSubmit={onSubmit} noValidate>
      <Field label="Email" htmlFor="email" compact>
        <Input
          id="email"
          value={profile.email ?? ""}
          disabled
          size="sm"
          className={accountInputClass}
        />
        <p className="mt-0.5 text-[0.625rem] text-text-secondary">
          Email is managed by your sign-in provider.
        </p>
      </Field>

      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="First name" htmlFor="firstName" compact required>
          <Input
            id="firstName"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            size="sm"
            className={accountInputClass}
            required
            autoComplete="given-name"
          />
        </Field>
        <Field label="Last name" htmlFor="lastName" compact required>
          <Input
            id="lastName"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            size="sm"
            className={accountInputClass}
            required
            autoComplete="family-name"
          />
        </Field>
      </div>

      <Field label="Phone" htmlFor="phone" compact>
        <Input
          id="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          size="sm"
          className={accountInputClass}
          inputMode="tel"
          autoComplete="tel"
        />
      </Field>

      <Button
        type="submit"
        size="sm"
        className="h-7 w-full text-xs sm:w-auto"
        disabled={pending}
      >
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
