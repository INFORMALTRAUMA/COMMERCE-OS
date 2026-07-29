import { AccountShell, ProfileForm } from "@/features/customers/components";
import { getCustomerProfile } from "@/features/customers/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

export default async function AccountProfilePage() {
  const identity = await requireAuthenticatedIdentity();
  const profile = await getCustomerProfile(identity);

  return (
    <AccountShell
      currentPath="/account/profile"
      title="Profile"
      description="Update how we address you. Email stays with your sign-in provider."
    >
      <section>
        <ProfileForm profile={profile} />
      </section>
    </AccountShell>
  );
}
