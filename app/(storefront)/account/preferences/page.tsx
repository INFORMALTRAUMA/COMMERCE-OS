import {
  AccountShell,
  AppearanceSetting,
  PreferencesForm,
} from "@/features/customers/components";
import { Rows } from "@/components/editorial";
import { getCustomerPreferences } from "@/features/customers/services";
import { canAccessAdmin } from "@/features/rbac/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

/**
 * Preferences — contact defaults, appearance, and a door to notifications.
 *
 * Notifications used to be a seventh peer destination. Folding them here keeps
 * the account spine to four items without deleting the centre.
 */
export default async function AccountPreferencesPage() {
  const identity = await requireAuthenticatedIdentity();
  const preferences = await getCustomerPreferences(identity);

  return (
    <AccountShell
      currentPath="/account/preferences"
      title="Preferences"
      description="How we contact you, and how this device looks."
    >
      <PreferencesForm
        preferences={preferences}
        showAdminAlerts={canAccessAdmin(identity.membership.role)}
      />
      <AppearanceSetting />
      <Rows aria-label="Related">
        <Rows.Item
          href="/account/notifications"
          title="Notifications"
          meta="Order and marketing updates in one place"
        />
      </Rows>
    </AccountShell>
  );
}
