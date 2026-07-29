import { MarketingNotifyForm, NotificationCentre } from "@/features/notifications/components";
import { listAdminNotifications } from "@/features/notifications/services";
import { hasPermission } from "@/features/rbac/services";
import { PERMISSIONS } from "@/config/constants";
import { requireAuthenticatedIdentity } from "@/features/identity/services";

/**
 * Admin notification centre + optional marketing blast.
 */
export default async function AdminNotificationsPage() {
  const identity = await requireAuthenticatedIdentity();
  const centre = await listAdminNotifications(identity);
  const canMarket = hasPermission(
    identity.membership.role,
    PERMISSIONS.MARKETING_EDIT,
  );

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <p className="text-caption font-medium tracking-wide text-text-secondary uppercase">
          Inbox
        </p>
        <h1 className="text-page-title font-semibold text-text-primary">
          Notifications
        </h1>
        <p className="max-w-2xl text-body text-text-secondary">
          Store alerts for new and paid orders. Channel delivery (email now;
          SMS/WhatsApp later) stays behind the same notification service.
        </p>
      </div>

      <NotificationCentre
        centre={centre}
        audience="ADMIN"
        emptyMessage="No admin alerts yet. New orders will appear here."
      />

      {canMarket ? <MarketingNotifyForm /> : null}
    </main>
  );
}
