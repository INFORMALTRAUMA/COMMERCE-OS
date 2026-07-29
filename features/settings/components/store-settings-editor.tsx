"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { checkoutConfig } from "@/config/checkout.config";
import { updateStoreSettingsAction } from "@/features/settings/api";
import {
  CURRENCY_OPTIONS,
  DAY_LABELS,
  LOCALE_OPTIONS,
  TIMEZONE_OPTIONS,
} from "@/features/settings/services/settings-defaults";
import type {
  DayKey,
  StoreSettingsView,
} from "@/features/settings/types";

type StoreSettingsEditorProps = {
  initial: StoreSettingsView;
};

type TabId =
  | "business"
  | "contact"
  | "hours"
  | "social"
  | "tax"
  | "shipping"
  | "regional"
  | "email";

const TABS: Array<{ id: TabId; label: string; help: string }> = [
  { id: "business", label: "Business", help: "Legal name and address" },
  { id: "contact", label: "Contact", help: "How customers reach you" },
  { id: "hours", label: "Hours", help: "When your store is open" },
  { id: "social", label: "Social", help: "Profile links" },
  { id: "tax", label: "Tax", help: "GST and tax display" },
  { id: "shipping", label: "Shipping", help: "Delivery options" },
  { id: "regional", label: "Regional", help: "Currency and timezone" },
  { id: "email", label: "Email", help: "Order notifications" },
];

export function StoreSettingsEditor({ initial }: StoreSettingsEditorProps) {
  const [settings, setSettings] = useState(initial);
  const [tab, setTab] = useState<TabId>("business");
  const [pending, startTransition] = useTransition();

  function patch<K extends keyof StoreSettingsView>(
    key: K,
    value: StoreSettingsView[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function save() {
    startTransition(async () => {
      const payload = {
        legalName: settings.legalName,
        tradeName: settings.tradeName,
        gstin: settings.gstin,
        addressLine1: settings.addressLine1,
        addressLine2: settings.addressLine2,
        city: settings.city,
        region: settings.region,
        postalCode: settings.postalCode,
        countryCode: settings.countryCode,
        supportEmail: settings.supportEmail,
        supportPhone: settings.supportPhone,
        whatsappPhone: settings.whatsappPhone,
        businessHours: settings.businessHours,
        socialLinks: settings.socialLinks,
        taxRateBps: settings.taxRateBps,
        taxLabel: settings.taxLabel,
        taxInclusive: settings.taxInclusive,
        freeShippingMinAmount: settings.freeShippingMinAmount,
        defaultShippingMethodId: settings.defaultShippingMethodId,
        shippingOriginPostalCode: settings.shippingOriginPostalCode,
        shippingMethodOverrides: settings.shippingMethodOverrides,
        currency: settings.currency,
        timezone: settings.timezone,
        locale: settings.locale,
        orderNotifyEmail: settings.orderNotifyEmail,
        fromEmailDisplay: settings.fromEmailDisplay,
        fromEmailAddress: settings.fromEmailAddress,
      };
      const result = await updateStoreSettingsAction(payload);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setSettings(result.data);
      toast.success("Settings saved");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map((entry) => (
          <Button
            key={entry.id}
            type="button"
            variant={tab === entry.id ? "default" : "outline"}
            className="min-h-11"
            onClick={() => setTab(entry.id)}
          >
            {entry.label}
          </Button>
        ))}
      </div>

      <p className="text-caption text-text-secondary">
        {TABS.find((entry) => entry.id === tab)?.help}
      </p>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-sm">
        {tab === "business" ? (
          <>
            <Field label="Legal business name">
              <Input
                value={settings.legalName ?? ""}
                onChange={(event) =>
                  patch("legalName", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
            <Field label="Trade name (shown to customers)">
              <Input
                value={settings.tradeName ?? ""}
                onChange={(event) =>
                  patch("tradeName", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
            <Field label="GSTIN" description="Optional — for Indian tax invoices">
              <Input
                value={settings.gstin ?? ""}
                onChange={(event) =>
                  patch("gstin", event.target.value.toUpperCase() || null)
                }
                className="min-h-11"
                placeholder="22AAAAA0000A1Z5"
              />
            </Field>
            <Field label="Address line 1">
              <Input
                value={settings.addressLine1 ?? ""}
                onChange={(event) =>
                  patch("addressLine1", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
            <Field label="Address line 2">
              <Input
                value={settings.addressLine2 ?? ""}
                onChange={(event) =>
                  patch("addressLine2", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="City">
                <Input
                  value={settings.city ?? ""}
                  onChange={(event) =>
                    patch("city", event.target.value || null)
                  }
                  className="min-h-11"
                />
              </Field>
              <Field label="State / region">
                <Input
                  value={settings.region ?? ""}
                  onChange={(event) =>
                    patch("region", event.target.value || null)
                  }
                  className="min-h-11"
                />
              </Field>
              <Field label="PIN code">
                <Input
                  value={settings.postalCode ?? ""}
                  onChange={(event) =>
                    patch("postalCode", event.target.value || null)
                  }
                  className="min-h-11"
                />
              </Field>
              <Field label="Country">
                <Input
                  value={settings.countryCode}
                  onChange={(event) =>
                    patch("countryCode", event.target.value.toUpperCase())
                  }
                  className="min-h-11"
                  maxLength={2}
                />
              </Field>
            </div>
          </>
        ) : null}

        {tab === "contact" ? (
          <>
            <Field label="Support email">
              <Input
                type="email"
                value={settings.supportEmail ?? ""}
                onChange={(event) =>
                  patch("supportEmail", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
            <Field label="Support phone">
              <Input
                value={settings.supportPhone ?? ""}
                onChange={(event) =>
                  patch("supportPhone", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
            <Field label="WhatsApp number">
              <Input
                value={settings.whatsappPhone ?? ""}
                onChange={(event) =>
                  patch("whatsappPhone", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
          </>
        ) : null}

        {tab === "hours" ? (
          <div className="space-y-3">
            {(Object.keys(DAY_LABELS) as DayKey[]).map((day) => {
              const hours = settings.businessHours[day];
              return (
                <div
                  key={day}
                  className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[7rem_1fr_1fr_auto] sm:items-center"
                >
                  <p className="font-medium text-text-primary">
                    {DAY_LABELS[day]}
                  </p>
                  <Input
                    type="time"
                    value={hours.open}
                    disabled={hours.closed}
                    onChange={(event) =>
                      patch("businessHours", {
                        ...settings.businessHours,
                        [day]: { ...hours, open: event.target.value },
                      })
                    }
                    className="min-h-11"
                  />
                  <Input
                    type="time"
                    value={hours.close}
                    disabled={hours.closed}
                    onChange={(event) =>
                      patch("businessHours", {
                        ...settings.businessHours,
                        [day]: { ...hours, close: event.target.value },
                      })
                    }
                    className="min-h-11"
                  />
                  <label className="flex min-h-11 items-center gap-2">
                    <Checkbox
                      checked={hours.closed}
                      onCheckedChange={(checked) =>
                        patch("businessHours", {
                          ...settings.businessHours,
                          [day]: { ...hours, closed: checked === true },
                        })
                      }
                    />
                    <span className="text-caption text-text-secondary">
                      Closed
                    </span>
                  </label>
                </div>
              );
            })}
          </div>
        ) : null}

        {tab === "social" ? (
          <>
            {(
              [
                ["website", "Website"],
                ["instagram", "Instagram"],
                ["facebook", "Facebook"],
                ["twitter", "X / Twitter"],
                ["youtube", "YouTube"],
                ["linkedin", "LinkedIn"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label}>
                <Input
                  value={settings.socialLinks[key] ?? ""}
                  onChange={(event) =>
                    patch("socialLinks", {
                      ...settings.socialLinks,
                      [key]: event.target.value || null,
                    })
                  }
                  className="min-h-11"
                  placeholder="https://"
                />
              </Field>
            ))}
          </>
        ) : null}

        {tab === "tax" ? (
          <>
            <Field
              label="Tax rate (%)"
              description="Example: 18 for 18% GST"
            >
              <Input
                inputMode="decimal"
                value={
                  settings.taxRateBps != null
                    ? String(settings.taxRateBps / 100)
                    : ""
                }
                onChange={(event) => {
                  const raw = event.target.value.trim();
                  if (!raw) {
                    patch("taxRateBps", null);
                    return;
                  }
                  const pct = Number(raw);
                  patch(
                    "taxRateBps",
                    Number.isFinite(pct) ? Math.round(pct * 100) : null,
                  );
                }}
                className="min-h-11"
              />
            </Field>
            <Field label="Tax label">
              <Input
                value={settings.taxLabel ?? ""}
                onChange={(event) =>
                  patch("taxLabel", event.target.value || null)
                }
                className="min-h-11"
                placeholder="GST"
              />
            </Field>
            <label className="flex min-h-11 items-center gap-3">
              <Checkbox
                checked={settings.taxInclusive === true}
                onCheckedChange={(checked) =>
                  patch("taxInclusive", checked === true)
                }
              />
              <span className="text-body text-text-primary">
                Prices already include tax
              </span>
            </label>
          </>
        ) : null}

        {tab === "shipping" ? (
          <>
            <Field
              label="Free shipping above (₹ in paise / minor units)"
              description="Leave empty for no free-shipping threshold"
            >
              <Input
                inputMode="numeric"
                value={
                  settings.freeShippingMinAmount != null
                    ? String(settings.freeShippingMinAmount)
                    : ""
                }
                onChange={(event) => {
                  const raw = event.target.value.trim();
                  patch(
                    "freeShippingMinAmount",
                    raw ? Math.max(0, Math.round(Number(raw))) : null,
                  );
                }}
                className="min-h-11"
              />
            </Field>
            <Field label="Default shipping method">
              <select
                className="min-h-11 w-full rounded-[var(--radius)] border border-border bg-surface px-3"
                value={settings.defaultShippingMethodId ?? ""}
                onChange={(event) =>
                  patch(
                    "defaultShippingMethodId",
                    event.target.value || null,
                  )
                }
              >
                {checkoutConfig.shippingMethods.map((method) => (
                  <option key={method.id} value={method.id}>
                    {method.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Warehouse / origin PIN">
              <Input
                value={settings.shippingOriginPostalCode ?? ""}
                onChange={(event) =>
                  patch(
                    "shippingOriginPostalCode",
                    event.target.value || null,
                  )
                }
                className="min-h-11"
              />
            </Field>
            <div className="space-y-3">
              <p className="text-caption font-medium text-text-primary">
                Delivery options
              </p>
              {checkoutConfig.shippingMethods.map((method) => {
                const override =
                  settings.shippingMethodOverrides[method.id] ?? {
                    enabled: true,
                    amountMinor: null,
                  };
                return (
                  <div
                    key={method.id}
                    className="rounded-xl border border-border p-3 space-y-3"
                  >
                    <label className="flex min-h-11 items-center gap-3">
                      <Checkbox
                        checked={override.enabled}
                        onCheckedChange={(checked) =>
                          patch("shippingMethodOverrides", {
                            ...settings.shippingMethodOverrides,
                            [method.id]: {
                              ...override,
                              enabled: checked === true,
                            },
                          })
                        }
                      />
                      <span className="text-body text-text-primary">
                        {method.label}
                      </span>
                    </label>
                    <Field label="Price override (minor units, optional)">
                      <Input
                        inputMode="numeric"
                        value={
                          override.amountMinor != null
                            ? String(override.amountMinor)
                            : ""
                        }
                        onChange={(event) => {
                          const raw = event.target.value.trim();
                          patch("shippingMethodOverrides", {
                            ...settings.shippingMethodOverrides,
                            [method.id]: {
                              ...override,
                              amountMinor: raw
                                ? Math.max(0, Math.round(Number(raw)))
                                : null,
                            },
                          });
                        }}
                        className="min-h-11"
                        placeholder={String(method.amountMinor)}
                      />
                    </Field>
                  </div>
                );
              })}
            </div>
          </>
        ) : null}

        {tab === "regional" ? (
          <>
            <Field label="Currency">
              <select
                className="min-h-11 w-full rounded-[var(--radius)] border border-border bg-surface px-3"
                value={settings.currency ?? "INR"}
                onChange={(event) => patch("currency", event.target.value)}
              >
                {CURRENCY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Timezone">
              <select
                className="min-h-11 w-full rounded-[var(--radius)] border border-border bg-surface px-3"
                value={settings.timezone ?? "Asia/Kolkata"}
                onChange={(event) => patch("timezone", event.target.value)}
              >
                {TIMEZONE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Language / locale">
              <select
                className="min-h-11 w-full rounded-[var(--radius)] border border-border bg-surface px-3"
                value={settings.locale ?? "en-IN"}
                onChange={(event) => patch("locale", event.target.value)}
              >
                {LOCALE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          </>
        ) : null}

        {tab === "email" ? (
          <>
            <Field
              label="Order notification email"
              description="Where new order alerts are sent"
            >
              <Input
                type="email"
                value={settings.orderNotifyEmail ?? ""}
                onChange={(event) =>
                  patch("orderNotifyEmail", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
            <Field label="From name (emails to customers)">
              <Input
                value={settings.fromEmailDisplay ?? ""}
                onChange={(event) =>
                  patch("fromEmailDisplay", event.target.value || null)
                }
                className="min-h-11"
                placeholder="Your Store"
              />
            </Field>
            <Field label="From email address">
              <Input
                type="email"
                value={settings.fromEmailAddress ?? ""}
                onChange={(event) =>
                  patch("fromEmailAddress", event.target.value || null)
                }
                className="min-h-11"
              />
            </Field>
          </>
        ) : null}
      </div>

      <Button
        type="button"
        className="min-h-11"
        onClick={save}
        disabled={pending}
      >
        {pending ? "Saving…" : "Save settings"}
      </Button>
    </div>
  );
}
