import {
  getUnreadCount,
  listAdminNotifications,
  listCustomerNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/features/notifications/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { apiError, apiSuccess } from "@/lib/api";
import { ValidationError } from "@/lib/errors";

/**
 * GET /api/notifications — list for the signed-in user
 * Query: audience=CUSTOMER|ADMIN, unreadOnly, page, pageSize
 */
export async function GET(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const url = new URL(request.url);
    const audience =
      url.searchParams.get("audience") === "ADMIN" ? "ADMIN" : "CUSTOMER";
    const input = {
      page: url.searchParams.get("page") ?? undefined,
      pageSize: url.searchParams.get("pageSize") ?? undefined,
      unreadOnly: url.searchParams.get("unreadOnly") ?? undefined,
    };

    const centre =
      audience === "ADMIN"
        ? await listAdminNotifications(identity, input)
        : await listCustomerNotifications(identity, input);

    const unreadCount = await getUnreadCount(identity, audience);
    return apiSuccess({ ...centre, unreadCount });
  } catch (error) {
    return apiError(error);
  }
}

/**
 * PATCH /api/notifications — mark read
 * Body: { id } or { markAll: true, audience }
 */
export async function PATCH(request: Request) {
  try {
    const identity = await requireAuthenticatedIdentity();
    const body = (await request.json()) as {
      id?: string;
      markAll?: boolean;
      audience?: "CUSTOMER" | "ADMIN";
    };

    if (body.markAll) {
      const audience = body.audience === "ADMIN" ? "ADMIN" : "CUSTOMER";
      const result = await markAllNotificationsRead(identity, audience);
      return apiSuccess(result);
    }

    if (!body.id) {
      throw new ValidationError("Notification id required");
    }

    const item = await markNotificationRead(identity, body.id);
    return apiSuccess(item);
  } catch (error) {
    return apiError(error);
  }
}
