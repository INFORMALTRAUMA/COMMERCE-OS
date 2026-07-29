"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  createAddressAction,
  updateAddressAction,
} from "@/features/customers/api";
import type { CustomerAddressView } from "@/features/customers/types";

type AddressFormProps = {
  address?: CustomerAddressView;
};

export function AddressForm({ address }: AddressFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [label, setLabel] = useState(address?.label ?? "");
  const [fullName, setFullName] = useState(address?.fullName ?? "");
  const [line1, setLine1] = useState(address?.line1 ?? "");
  const [line2, setLine2] = useState(address?.line2 ?? "");
  const [city, setCity] = useState(address?.city ?? "");
  const [state, setState] = useState(address?.state ?? "");
  const [postalCode, setPostalCode] = useState(address?.postalCode ?? "");
  const [country, setCountry] = useState(address?.country ?? "IN");
  const [phone, setPhone] = useState(address?.phone ?? "");
  const [isDefaultShipping, setIsDefaultShipping] = useState(
    address?.isDefaultShipping ?? false,
  );
  const [isDefaultBilling, setIsDefaultBilling] = useState(
    address?.isDefaultBilling ?? false,
  );

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const payload = {
      label,
      fullName,
      line1,
      line2,
      city,
      state,
      postalCode,
      country,
      phone,
      isDefaultShipping,
      isDefaultBilling,
    };

    startTransition(async () => {
      const result = address
        ? await updateAddressAction(address.id, payload)
        : await createAddressAction(payload);

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(address ? "Address updated" : "Address saved");
      router.push("/account/addresses");
      router.refresh();
    });
  }

  return (
    <form className="max-w-md space-y-2" onSubmit={onSubmit} noValidate>
      <Field label="Label" htmlFor="label" compact>
        <Input
          id="label"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder="Home, Work…"
          size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
        />
      </Field>

      <Field label="Full name" htmlFor="fullName" compact required>
        <Input
          id="fullName"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
          required
          autoComplete="name"
        />
      </Field>

      <Field label="Address line 1" htmlFor="line1" compact required>
        <Input
          id="line1"
          value={line1}
          onChange={(event) => setLine1(event.target.value)}
          size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
          required
          autoComplete="address-line1"
        />
      </Field>

      <Field label="Address line 2" htmlFor="line2" compact>
        <Input
          id="line2"
          value={line2}
          onChange={(event) => setLine2(event.target.value)}
          size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
          autoComplete="address-line2"
        />
      </Field>

      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="City" htmlFor="city" compact required>
          <Input
            id="city"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
            required
            autoComplete="address-level2"
          />
        </Field>
        <Field label="State" htmlFor="state" compact required>
          <Input
            id="state"
            value={state}
            onChange={(event) => setState(event.target.value)}
            size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
            required
            autoComplete="address-level1"
          />
        </Field>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="PIN / postal code" htmlFor="postalCode" compact required>
          <Input
            id="postalCode"
            value={postalCode}
            onChange={(event) => setPostalCode(event.target.value)}
            size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
            required
            autoComplete="postal-code"
          />
        </Field>
        <Field label="Country" htmlFor="country" compact required>
          <Input
            id="country"
            value={country}
            onChange={(event) => setCountry(event.target.value.toUpperCase())}
            size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
            required
            maxLength={2}
            autoComplete="country"
          />
        </Field>
      </div>

      <Field label="Phone" htmlFor="phone" compact>
        <Input
          id="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          size="sm"
          className="h-7 rounded-[0.25rem] px-2 py-0 text-xs leading-none"
          inputMode="tel"
          autoComplete="tel"
        />
      </Field>

      <div className="space-y-1.5 border-t border-rule pt-2.5">
        <label className="flex min-h-8 items-center gap-2 text-xs">
          <Checkbox
            checked={isDefaultShipping}
            onCheckedChange={(checked) =>
              setIsDefaultShipping(checked === true)
            }
          />
          <span className="text-text-primary">
            Default shipping address
          </span>
        </label>
        <label className="flex min-h-8 items-center gap-2 text-xs">
          <Checkbox
            checked={isDefaultBilling}
            onCheckedChange={(checked) =>
              setIsDefaultBilling(checked === true)
            }
          />
          <span className="text-text-primary">
            Default billing address
          </span>
        </label>
      </div>

      <Button type="submit" size="sm" className="h-7 w-full text-xs sm:w-auto" disabled={pending}>
        {pending ? "Saving…" : address ? "Update address" : "Save address"}
      </Button>
    </form>
  );
}
