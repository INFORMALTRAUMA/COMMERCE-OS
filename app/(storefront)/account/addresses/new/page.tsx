import { AccountShell, AddressForm } from "@/features/customers/components";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

export default async function NewAddressPage() {
  await requireAuthenticatedIdentity();

  return (
    <AccountShell
      currentPath="/account/addresses"
      title="Add address"
      description="Save a shipping or billing address to your account."
    >
      <section>
        <AddressForm />
      </section>
    </AccountShell>
  );
}
