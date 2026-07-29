import { AccountShell, PasswordForm } from "@/features/customers/components";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

export default async function AccountSecurityPage() {
  await requireAuthenticatedIdentity();

  return (
    <AccountShell
      currentPath="/account/security"
      title="Sign-in & security"
      description="Change your password. Email stays with your sign-in provider."
    >
      <section>
        <PasswordForm />
      </section>
    </AccountShell>
  );
}
