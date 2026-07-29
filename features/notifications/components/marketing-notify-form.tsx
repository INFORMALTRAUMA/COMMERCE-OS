"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  sendMarketingNotificationAction,
  type NotificationActionState,
} from "@/features/notifications/api";

const initial: NotificationActionState = { ok: false, message: "" };

export function MarketingNotifyForm() {
  const [state, action, pending] = useActionState(
    sendMarketingNotificationAction,
    initial,
  );

  return (
    <form
      action={action}
      className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-5"
    >
      <div>
        <h2 className="text-card-title font-semibold text-text-primary">
          Marketing notification
        </h2>
        <p className="mt-1 text-caption text-text-secondary">
          Sends to customers who opted into marketing (email and/or in-app). SMS
          and WhatsApp stay off until those providers are configured.
        </p>
      </div>
      <Field label="Title" htmlFor="title">
        <Input
          id="title"
          name="title"
          required
          className="min-h-11"
          placeholder="Weekend sale"
        />
      </Field>
      <Field label="Message" htmlFor="body">
        <textarea
          id="body"
          name="body"
          required
          rows={3}
          className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-body text-text-primary"
          placeholder="Save 15% this weekend with code WEEKEND."
        />
      </Field>
      <Field label="Link (optional)" htmlFor="href">
        <Input
          id="href"
          name="href"
          className="min-h-11"
          placeholder="/products"
        />
      </Field>
      {state.message ? (
        <p
          className={
            state.ok ? "text-caption text-success" : "text-caption text-error"
          }
        >
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="min-h-11" disabled={pending}>
        {pending ? "Sending…" : "Send to opted-in customers"}
      </Button>
    </form>
  );
}
