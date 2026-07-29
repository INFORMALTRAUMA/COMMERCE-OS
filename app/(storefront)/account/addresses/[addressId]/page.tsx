import { notFound } from "next/navigation";

import { AccountShell, AddressForm } from "@/features/customers/components";
import { getCustomerAddress } from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

type EditAddressPageProps = {
  params: Promise<{ addressId: string }>;
};

export default async function EditAddressPage({
  params,
}: EditAddressPageProps) {
  const { addressId } = await params;
  const identity = await requireAuthenticatedIdentity();

  let address;
  try {
    address = await getCustomerAddress(identity, addressId);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <AccountShell
      currentPath="/account/addresses"
      title="Edit address"
      description="Update this saved address."
    >
      <section>
        <AddressForm address={address} />
      </section>
    </AccountShell>
  );
}
