import { AccountShell } from "@/features/customers/components";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { NotificationCentre } from "@/features/notifications/components";
import { listCustomerNotifications } from "@/features/notifications/services";

/**
 * Customer notification centre.
 *
 * Lives under (storefront) so it inherits the shell. It previously sat in its
 * own (account) route group with no layout, which rendered it with no header,
 * no bottom nav, and no footer — a page the account nav linked to with no way
 * back out.
 */
export default async function AccountNotificationsPage() {
  const identity = await requireAuthenticatedIdentity();
  const centre = await listCustomerNotifications(identity);

  return (
    <AccountShell
      title="Notifications"
      description="Order and marketing updates in one place."
      currentPath="/account/notifications"
    >
      <NotificationCentre
        centre={centre}
        audience="CUSTOMER"
        emptyMessage="No notifications yet. Order updates will appear here."
      />
    </AccountShell>
  );
}
