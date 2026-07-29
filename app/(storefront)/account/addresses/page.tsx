import Link from "next/link";

import { Button } from "@/components/ui/button";
import { AccountShell, AddressList } from "@/features/customers/components";
import { listCustomerAddresses } from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

export default async function AccountAddressesPage() {
  const identity = await requireAuthenticatedIdentity();
  const addresses = await listCustomerAddresses(identity);

  return (
    <AccountShell
      currentPath="/account/addresses"
      title="Saved addresses"
      description="Reuse shipping and billing addresses at checkout."
    >
      <div className="flex justify-end">
        <Button asChild size="sm">
          <Link href="/account/addresses/new">Add address</Link>
        </Button>
      </div>
      <AddressList addresses={addresses} />
    </AccountShell>
  );
}
