"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { Rows } from "@/components/editorial";
import { Button } from "@/components/ui/button";
import { deleteAddressAction } from "@/features/customers/api";
import type { CustomerAddressView } from "@/features/customers/types";

type AddressListProps = {
  addresses: CustomerAddressView[];
};

/**
 * Saved addresses as manage-grammar rows.
 *
 * A card per address was the previous pattern: bordered box, shadow, nested
 * buttons. Rows present the address as data with one trailing control cluster —
 * edit is the primary affordance; remove is secondary and never nested inside a
 * navigational link.
 */
export function AddressList({ addresses }: AddressListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (addresses.length === 0) {
    return (
      <div className="border-t border-rule py-5">
        <p className="text-sm text-text-secondary">
          No saved addresses yet. Add one for faster checkout.
        </p>
        <Button asChild size="sm" className="mt-3">
          <Link href="/account/addresses/new">Add address</Link>
        </Button>
      </div>
    );
  }

  function onDelete(addressId: string) {
    startTransition(async () => {
      const result = await deleteAddressAction(addressId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Address removed");
      router.refresh();
    });
  }

  return (
    <Rows aria-label="Saved addresses" compact>
      {addresses.map((address) => {
        const flags = [
          address.isDefaultShipping ? "Default shipping" : null,
          address.isDefaultBilling ? "Default billing" : null,
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <Rows.Item
            key={address.id}
            title={address.label || address.fullName}
            meta={
              <>
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}
                <br />
                {address.city}, {address.state} {address.postalCode}
                {flags ? (
                  <>
                    <br />
                    {flags}
                  </>
                ) : null}
              </>
            }
            action={
              <span className="flex flex-col gap-2 sm:flex-row">
                <Button asChild variant="outline" size="sm" className="min-h-9">
                  <Link href={`/account/addresses/${address.id}`}>Edit</Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="min-h-9"
                  disabled={pending}
                  onClick={() => onDelete(address.id)}
                >
                  Remove
                </Button>
              </span>
            }
          />
        );
      })}
    </Rows>
  );
}
