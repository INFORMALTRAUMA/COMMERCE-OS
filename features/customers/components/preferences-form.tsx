"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { updatePreferencesAction } from "@/features/customers/api";
import type { CustomerPreferencesView } from "@/features/customers/types";

type PreferencesFormProps = {
  preferences: CustomerPreferencesView;
  showAdminAlerts?: boolean;
};

export function PreferencesForm({
  preferences,
  showAdminAlerts = false,
}: PreferencesFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [marketingEmails, setMarketingEmails] = useState(
    preferences.marketingEmails,
  );
  const [orderEmails, setOrderEmails] = useState(preferences.orderEmails);
  const [smsUpdates, setSmsUpdates] = useState(preferences.smsUpdates);
  const [inAppOrders, setInAppOrders] = useState(preferences.inAppOrders);
  const [inAppMarketing, setInAppMarketing] = useState(
    preferences.inAppMarketing,
  );
  const [whatsappUpdates, setWhatsappUpdates] = useState(
    preferences.whatsappUpdates,
  );
  const [adminOrderAlerts, setAdminOrderAlerts] = useState(
    preferences.adminOrderAlerts,
  );
  const [preferredLocale, setPreferredLocale] = useState(
    preferences.preferredLocale,
  );
  const [preferredCurrency, setPreferredCurrency] = useState(
    preferences.preferredCurrency,
  );

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updatePreferencesAction({
        marketingEmails,
        orderEmails,
        smsUpdates,
        inAppOrders,
        inAppMarketing,
        whatsappUpdates,
        adminOrderAlerts,
        preferredLocale,
        preferredCurrency,
      });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Preferences saved");
      router.refresh();
    });
  }

  return (
    <form className="space-y-2.5" onSubmit={onSubmit} noValidate>
      <div className="grid gap-1.5 border-t border-rule pt-2.5 sm:grid-cols-2">
        <p className="text-[0.5625rem] font-medium tracking-[0.06em] text-text-secondary uppercase sm:col-span-2">
          Notifications
        </p>
        <label className="flex min-h-7 items-center gap-2 text-xs">
          <Checkbox
            checked={orderEmails}
            onCheckedChange={(checked) => setOrderEmails(checked === true)}
          />
          <span className="text-text-primary">
            Order and shipping emails
          </span>
        </label>
        <label className="flex min-h-7 items-center gap-2 text-xs">
          <Checkbox
            checked={inAppOrders}
            onCheckedChange={(checked) => setInAppOrders(checked === true)}
          />
          <span className="text-text-primary">
            Order updates in notification centre
          </span>
        </label>
        <label className="flex min-h-7 items-center gap-2 text-xs">
          <Checkbox
            checked={marketingEmails}
            onCheckedChange={(checked) => setMarketingEmails(checked === true)}
          />
          <span className="text-text-primary">
            Marketing and offers by email
          </span>
        </label>
        <label className="flex min-h-7 items-center gap-2 text-xs">
          <Checkbox
            checked={inAppMarketing}
            onCheckedChange={(checked) => setInAppMarketing(checked === true)}
          />
          <span className="text-text-primary">
            Marketing in notification centre
          </span>
        </label>
        <label className="flex min-h-7 items-center gap-2 text-xs">
          <Checkbox
            checked={smsUpdates}
            onCheckedChange={(checked) => setSmsUpdates(checked === true)}
          />
          <span className="text-text-primary">
            SMS order updates (when SMS is enabled)
          </span>
        </label>
        <label className="flex min-h-7 items-center gap-2 text-xs">
          <Checkbox
            checked={whatsappUpdates}
            onCheckedChange={(checked) => setWhatsappUpdates(checked === true)}
          />
          <span className="text-text-primary">
            WhatsApp order updates (when WhatsApp is enabled)
          </span>
        </label>
        {showAdminAlerts ? (
          <label className="flex min-h-7 items-center gap-2 text-xs">
            <Checkbox
              checked={adminOrderAlerts}
              onCheckedChange={(checked) =>
                setAdminOrderAlerts(checked === true)
              }
            />
            <span className="text-text-primary">
              Email me about new store orders
            </span>
          </label>
        ) : null}
      </div>

      <div className="grid max-w-md gap-2 sm:grid-cols-2">
        <Field label="Preferred locale" htmlFor="locale" compact>
          <Input
            id="locale"
            value={preferredLocale}
            onChange={(event) => setPreferredLocale(event.target.value)}
            size="sm"
            className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
            placeholder="en-IN"
          />
        </Field>
        <Field label="Preferred currency" htmlFor="currency" compact>
          <Input
            id="currency"
            value={preferredCurrency}
            onChange={(event) =>
              setPreferredCurrency(event.target.value.toUpperCase())
            }
            size="sm"
            className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
            maxLength={3}
            placeholder="INR"
          />
        </Field>
      </div>

      <Button
        type="submit"
        size="sm"
        className="h-7 w-full text-xs sm:w-auto"
        disabled={pending}
      >
        {pending ? "Saving…" : "Save preferences"}
      </Button>
    </form>
  );
}
