"use client";

import * as React from "react";
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import type { z } from "zod";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { checkoutConfig } from "@/config/checkout.config";
import type { placeCheckoutSchema } from "@/features/checkout/validation";

type FormValues = z.infer<typeof placeCheckoutSchema>;

type AddressFieldsProps = {
  prefix: "shipping" | "billing";
  register: UseFormRegister<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
  errors: FieldErrors<FormValues>;
  autoCompletePrefix: string;
};

type PinLookupCache = {
  pin: string;
  status: "loading" | "resolved" | "failed";
  city?: string;
  state?: string;
};

const showCountryField = checkoutConfig.supportedCountries.length > 1;

export const checkoutInputClass =
  "h-6 rounded-[0.2rem] border-[#E5E5E5] bg-white px-1.5 py-0 text-[0.6875rem] leading-none focus-visible:border-text-primary";

/**
 * Address grid — name, line1, optional line2, city | state | PIN.
 */
export function AddressFields({
  prefix,
  register,
  setValue,
  watch,
  errors,
  autoCompletePrefix,
}: AddressFieldsProps) {
  const fieldErrors = errors[prefix];
  const country = watch(`${prefix}.country`);
  const postalCode = watch(`${prefix}.postalCode`);
  const city = watch(`${prefix}.city`);
  const state = watch(`${prefix}.state`);
  const isIndia = country === "IN";
  const pinComplete = isIndia && /^\d{6}$/.test(postalCode ?? "");

  const [lookup, setLookup] = React.useState<PinLookupCache | null>(null);
  const line2Value = watch(`${prefix}.line2`);
  const [showLine2, setShowLine2] = React.useState(
    () => Boolean(line2Value && String(line2Value).trim()),
  );

  React.useEffect(() => {
    if (line2Value && String(line2Value).trim()) setShowLine2(true);
  }, [line2Value]);

  React.useEffect(() => {
    if (!pinComplete || !postalCode) return;
    const pin = postalCode;
    let cancelled = false;

    void (async () => {
      setLookup({ pin, status: "loading" });
      try {
        const response = await fetch(`/api/checkout/pin/${pin}`);
        const payload = (await response.json()) as {
          success: boolean;
          data?: { city: string; state: string };
        };
        if (cancelled) return;
        if (!payload.success || !payload.data) {
          setLookup({ pin, status: "failed" });
          return;
        }
        setValue(`${prefix}.city`, payload.data.city, {
          shouldValidate: true,
          shouldDirty: true,
        });
        setValue(`${prefix}.state`, payload.data.state, {
          shouldValidate: true,
          shouldDirty: true,
        });
        setLookup({
          pin,
          status: "resolved",
          city: payload.data.city,
          state: payload.data.state,
        });
      } catch {
        if (!cancelled) setLookup({ pin, status: "failed" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pinComplete, postalCode, prefix, setValue]);

  const active = lookup?.pin === postalCode ? lookup : null;
  const lookupState = !isIndia
    ? "idle"
    : !pinComplete
      ? "idle"
      : (active?.status ?? "loading");

  return (
    <div className="grid gap-1 sm:grid-cols-6">
      <Field
        compact
        className="sm:col-span-6"
        label="Full name"
        htmlFor={`${prefix}-fullName`}
        required
        error={fieldErrors?.fullName?.message}
      >
        <Input
          size="sm"
          id={`${prefix}-fullName`}
          className={checkoutInputClass}
          autoComplete={`${autoCompletePrefix} name`}
          {...register(`${prefix}.fullName`)}
        />
      </Field>

      <Field
        compact
        className="sm:col-span-6"
        label="Address line 1"
        htmlFor={`${prefix}-line1`}
        required
        error={fieldErrors?.line1?.message}
      >
        <Input
          size="sm"
          id={`${prefix}-line1`}
          className={checkoutInputClass}
          autoComplete={`${autoCompletePrefix} address-line1`}
          {...register(`${prefix}.line1`)}
        />
      </Field>

      {showLine2 ? (
        <Field
          compact
          className="sm:col-span-6"
          label="Address line 2"
          htmlFor={`${prefix}-line2`}
          error={fieldErrors?.line2?.message}
        >
          <Input
            size="sm"
            id={`${prefix}-line2`}
            className={checkoutInputClass}
            placeholder="Optional"
            autoComplete={`${autoCompletePrefix} address-line2`}
            {...register(`${prefix}.line2`)}
          />
        </Field>
      ) : (
        <div className="sm:col-span-6 -mt-0.5">
          <button
            type="button"
            className="text-[0.6875rem] text-[#717171] underline-offset-2 hover:underline"
            onClick={() => setShowLine2(true)}
          >
            + Address line 2
          </button>
        </div>
      )}

      <Field
        compact
        className="sm:col-span-2"
        label="City"
        htmlFor={`${prefix}-city`}
        required
        error={fieldErrors?.city?.message}
      >
        <Input
          size="sm"
          id={`${prefix}-city`}
          className={checkoutInputClass}
          autoComplete={`${autoCompletePrefix} address-level2`}
          {...register(`${prefix}.city`)}
        />
      </Field>

      <Field
        compact
        className="sm:col-span-2"
        label="State"
        htmlFor={`${prefix}-state`}
        required
        error={fieldErrors?.state?.message}
      >
        <Input
          size="sm"
          id={`${prefix}-state`}
          className={checkoutInputClass}
          autoComplete={`${autoCompletePrefix} address-level1`}
          {...register(`${prefix}.state`)}
        />
      </Field>

      <Field
        compact
        className="sm:col-span-2"
        label={isIndia ? "PIN code" : "Postal code"}
        htmlFor={`${prefix}-postalCode`}
        required
        error={fieldErrors?.postalCode?.message}
        description={
          lookupState === "loading"
            ? "Finding city…"
            : lookupState === "resolved"
              ? `${city}, ${state}`
              : undefined
        }
      >
        <Input
          size="sm"
          id={`${prefix}-postalCode`}
          className={checkoutInputClass}
          inputMode={isIndia ? "numeric" : "text"}
          autoComplete={`${autoCompletePrefix} postal-code`}
          {...register(`${prefix}.postalCode`)}
        />
      </Field>

      {showCountryField ? (
        <Field
          compact
          className="sm:col-span-6"
          label="Country"
          htmlFor={`${prefix}-country`}
          required
          error={fieldErrors?.country?.message}
        >
          <Input
            size="sm"
            id={`${prefix}-country`}
            className={checkoutInputClass}
            autoComplete={`${autoCompletePrefix} country`}
            {...register(`${prefix}.country`)}
          />
        </Field>
      ) : (
        <input type="hidden" {...register(`${prefix}.country`)} />
      )}
    </div>
  );
}
