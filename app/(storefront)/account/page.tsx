import {
  Bell,
  ChevronRight,
  CreditCard,
  Home,
  Lock,
  MapPin,
  Package,
  Settings,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { ComponentType } from "react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { AccountDashboardActions } from "@/features/customers/components";
import { getAccountSummary } from "@/features/customers/services";
import type {
  CustomerActiveOrder,
  CustomerProductSummary,
  CustomerProfileView,
} from "@/features/customers/types";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { orderStatusLabel } from "@/features/orders/lib/order-labels";
import type { OrderStatus } from "@/features/orders/types";
import { RecentlyViewedRail } from "@/features/storefront/components/recently-viewed-rail";
import { createLogger } from "@/lib/logging";
import { cn } from "@/lib/utils";

const log = createLogger("account.page");

const navigationCards = [
  {
    href: "/account/orders",
    label: "Orders",
    description: "Purchases and invoices",
    icon: Package,
  },
  {
    href: "/account/addresses",
    label: "Addresses",
    description: "Delivery details",
    icon: MapPin,
  },
  {
    href: "/account/preferences",
    label: "Preferences",
    description: "Email, language, currency",
    icon: Settings,
  },
  {
    href: "/account/security",
    label: "Security",
    description: "Password and sessions",
    icon: Lock,
  },
] as const;

const preferenceCards = [
  { label: "Email notifications", value: "Order updates on", icon: Bell },
  { label: "Appearance", value: "System default", icon: Settings },
  { label: "Currency", value: "INR", icon: CreditCard },
  { label: "Active sessions", value: "This device", icon: ShieldCheck },
] as const;

/**
 * Account landing — a premium shopping dashboard with live order context.
 */
export default async function AccountPage() {
  const identity = await requireAuthenticatedIdentity();
  const summary = await getAccountSummary(identity);
  const profile = summary.profile;
  const displayName = getDisplayName(profile);
  const firstName = profile.firstName || displayName.split(" ")[0] || "there";
  const active = summary.activeOrder;
  const memberSince = profile.createdAt
    ? new Intl.DateTimeFormat("en-IN", { year: "numeric" }).format(
        new Date(profile.createdAt),
      )
    : "Today";

  log.info(
    { userId: identity.user.id, storeId: identity.membership.store.id },
    "Account viewed",
  );

  return (
    <main className="mx-auto flex w-full max-w-(--content-max) flex-1 flex-col px-(--content-pad) pt-3 pb-6">
      <section className="border-rule bg-background rounded-md border p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <Avatar profile={profile} />
            <div className="min-w-0">
              <p className="text-text-secondary text-[0.5625rem] font-medium tracking-[0.08em] uppercase">
                {profile.storeName} account
              </p>
              <h1 className="text-text-primary mt-0.5 text-lg font-semibold tracking-tight sm:text-xl">
                Welcome back, {firstName}
              </h1>
              <p className="text-text-secondary mt-0.5 max-w-xl text-[0.6875rem]">
                Here is what is happening with your orders, saved pieces, and
                profile.
              </p>
            </div>
          </div>

          <Button asChild size="sm" className="h-7 w-full text-xs sm:w-auto">
            <Link href="/account/profile">
              Edit profile
              <ChevronRight className="size-3.5" strokeWidth={1.5} aria-hidden />
            </Link>
          </Button>
        </div>

        <div className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Orders" value={summary.recentOrderCount} />
          <StatCard label="Currently shipping" value={active ? 1 : 0} />
          <StatCard label="Addresses" value={summary.addressCount} />
          <StatCard label="Member since" value={memberSince} />
        </div>
      </section>

      <section className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
        <LatestOrderCard active={active} />

        <div className="grid gap-3">
          <section className="border-rule bg-background rounded-md border p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-text-primary text-xs font-semibold tracking-tight">
                  Default address
                </h2>
                <p className="text-text-secondary mt-0.5 text-[0.6875rem]">
                  {summary.defaultShippingAddress
                    ? `${summary.defaultShippingAddress.city}, ${summary.defaultShippingAddress.state}`
                    : "Add a delivery address for faster checkout."}
                </p>
              </div>
              <Home className="text-text-secondary size-4" strokeWidth={1.5} />
            </div>
            <Button asChild variant="outline" size="sm" className="mt-2.5 h-7 w-full text-xs">
              <Link href="/account/addresses">
                {summary.defaultShippingAddress
                  ? "Edit address"
                  : "Add address"}
              </Link>
            </Button>
          </section>

          <AccountDashboardActions />
        </div>
      </section>

      <section className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
        {navigationCards.map((item) => (
          <DashboardLink key={item.href} {...item} />
        ))}
      </section>

      <section className="mt-3 grid gap-3 lg:grid-cols-2">
        <section className="border-rule bg-background rounded-md border">
          <div className="border-rule flex items-baseline justify-between gap-2 border-b px-3 py-2.5">
            <div>
              <h2 className="text-text-primary text-xs font-semibold tracking-tight">
                Recent orders
              </h2>
              <p className="text-text-secondary mt-0.5 text-[0.6875rem]">
                {summary.recentOrderCount === 0
                  ? "No purchases yet"
                  : `${summary.recentOrderCount} total`}
              </p>
            </div>
            <Link
              href="/account/orders"
              className="text-text-primary text-[0.6875rem] font-medium underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="divide-rule divide-y">
            {summary.recentOrders.length > 0 ? (
              summary.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/account/orders/${order.id}`}
                  className="group ease-brand hover:bg-surface-muted/60 focus-visible:ring-ring flex items-center gap-2.5 px-3 py-2.5 transition-colors duration-(--dur-tap) focus-visible:ring-2 focus-visible:outline-none"
                >
                  <ProductThumb
                    src={order.imageUrl}
                    name={order.productName ?? order.orderNumber}
                    className="size-10"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="text-text-primary block truncate text-xs font-semibold tracking-tight">
                      {order.productName ?? order.orderNumber}
                    </span>
                    <span className="text-text-secondary mt-0.5 block text-[0.6875rem]">
                      {orderStatusLabel(order.status as OrderStatus)} ·{" "}
                      <span data-numeric>
                        {formatMoneyMinor(order.totalAmount, order.currency)}
                      </span>
                    </span>
                  </span>
                  <span className="text-text-secondary group-hover:text-text-primary text-[0.6875rem] transition-colors">
                    {order.status === "SHIPPED" ? "Track" : "View"}
                  </span>
                </Link>
              ))
            ) : (
              <div className="px-3 py-2.5">
                <p className="text-text-secondary text-xs">
                  Start with the pieces made for your everyday rituals.
                </p>
                <Button asChild size="sm" className="mt-2 h-7 text-xs">
                  <Link href="/products">Shop products</Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        <section className="border-rule bg-background rounded-md border">
          <div className="border-rule border-b px-3 py-2.5">
            <h2 className="text-text-primary text-xs font-semibold tracking-tight">
              Preferences and security
            </h2>
            <p className="text-text-secondary mt-0.5 text-[0.6875rem]">
              Quick profile controls without digging through menus.
            </p>
          </div>
          <div className="grid gap-1.5 p-2.5 sm:grid-cols-2">
            {preferenceCards.map((item) => (
              <div
                key={item.label}
                className="border-rule bg-surface rounded-md border p-2.5"
              >
                <item.icon
                  className="text-text-secondary mb-1.5 size-3.5"
                  strokeWidth={1.5}
                  aria-hidden
                />
                <p className="text-text-primary text-xs font-semibold tracking-tight">
                  {item.label}
                </p>
                <p className="text-text-secondary mt-0.5 text-[0.6875rem]">{item.value}</p>
              </div>
            ))}
          </div>
        </section>
      </section>

      <RecentlyViewedRail className="mt-5" />

      {summary.recommendedProducts.length > 0 ? (
        <section className="mt-5">
          <div className="mb-2 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-text-primary text-sm font-semibold tracking-tight">
                Recommended for you
              </h2>
              <p className="text-text-secondary mt-0.5 text-[0.6875rem]">
                Fresh arrivals and customer favorites from the shop.
              </p>
            </div>
            <Link
              href="/products"
              className="text-text-primary hidden text-xs font-medium underline-offset-4 hover:underline sm:block"
            >
              Shop all
            </Link>
          </div>
          <div className="grid gap-x-3 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {summary.recommendedProducts.map((product) => (
              <RecommendationCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}

function Avatar({ profile }: { profile: CustomerProfileView }) {
  const initials =
    [profile.firstName?.[0], profile.lastName?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() ||
    profile.email?.[0]?.toUpperCase() ||
    "?";

  return (
    <div className="border-rule bg-surface-muted text-text-primary flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border text-xs font-semibold sm:size-12">
      {profile.imageUrl ? (
        <Image
          src={profile.imageUrl}
          alt=""
          width={48}
          height={48}
          className="size-full object-cover"
          unoptimized
        />
      ) : (
        initials
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="border-rule bg-surface rounded-md border px-2.5 py-1.5">
      <p className="text-text-secondary text-[0.625rem]">{label}</p>
      <p className="text-text-primary mt-0.5 text-sm font-semibold tracking-tight">
        {value}
      </p>
    </div>
  );
}

function LatestOrderCard({ active }: { active: CustomerActiveOrder | null }) {
  if (!active) {
    return (
      <section className="border-rule bg-background rounded-md border p-3">
        <div className="flex items-start gap-2.5">
          <span className="bg-surface-muted flex size-8 shrink-0 items-center justify-center rounded-full">
            <Truck className="text-text-primary size-3.5" strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-text-secondary text-[0.625rem] font-medium tracking-[0.08em] uppercase">
              Current order
            </p>
            <h2 className="text-text-primary mt-1 text-base font-semibold tracking-tight">
              Nothing shipping right now
            </h2>
            <p className="text-text-secondary mt-1 text-[0.6875rem]">
              Your next order will appear here with delivery progress and
              tracking.
            </p>
            <Button asChild size="sm" className="mt-2.5 h-7 text-xs">
              <Link href="/products">Continue shopping</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const progress = getProgress(active.status);
  const arrival = active.estimatedDelivery
    ? new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        month: "short",
        day: "numeric",
      }).format(new Date(active.estimatedDelivery))
    : "soon";

  return (
    <section className="border-rule bg-background rounded-md border p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <ProductThumb
          src={active.imageUrl}
          name={active.productName ?? active.orderNumber}
          className="size-16 sm:size-20"
        />
        <div className="min-w-0 flex-1">
          <p className="text-text-secondary text-[0.625rem] font-medium tracking-[0.08em] uppercase">
            Your latest order
          </p>
          <div className="mt-1.5 flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <h2 className="text-text-primary truncate text-base font-semibold tracking-tight">
                {active.productName ?? active.orderNumber}
              </h2>
              <p className="text-text-secondary mt-0.5 text-[0.6875rem]">
                {active.itemCount} {active.itemCount === 1 ? "item" : "items"} ·{" "}
                <span data-numeric>
                  {formatMoneyMinor(active.totalAmount, active.currency)}
                </span>
              </p>
            </div>
            <div className="border-rule bg-surface shrink-0 rounded-md border px-2.5 py-1.5">
              <p className="text-text-secondary text-[0.625rem]">Arriving</p>
              <p className="text-text-primary mt-0.5 text-xs font-semibold">
                {arrival}
              </p>
            </div>
          </div>

          <div className="mt-3">
            <div className="bg-surface-muted h-1 overflow-hidden rounded-full">
              <div
                className="bg-text-primary h-full rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-text-secondary mt-1.5 flex justify-between text-[0.625rem]">
              <span>Ordered</span>
              <span>{orderStatusLabel(active.status as OrderStatus)}</span>
              <span>Delivered</span>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Button asChild size="sm" className="h-7 text-xs">
              <Link href={`/account/orders/${active.id}/tracking`}>
                Track order
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="h-7 text-xs">
              <Link href={`/account/orders/${active.id}`}>Order details</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function DashboardLink({
  href,
  label,
  description,
  icon: Icon,
}: {
  href: string;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <Link
      href={href}
      className="group border-rule bg-background ease-brand hover:border-text-primary focus-visible:ring-ring rounded-md border px-2.5 py-2 transition-colors duration-(--dur-tap) focus-visible:ring-2 focus-visible:outline-none"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <span className="bg-surface-muted text-text-primary flex size-7 items-center justify-center rounded-full">
            <Icon className="size-3.5" strokeWidth={1.5} />
          </span>
          <span>
            <span className="text-text-primary block text-xs font-semibold tracking-tight">
              {label}
            </span>
            <span className="text-text-secondary text-[0.625rem]">{description}</span>
          </span>
        </span>
        <ChevronRight
          className="text-text-secondary group-hover:text-text-primary size-3.5 transition-colors"
          strokeWidth={1.5}
          aria-hidden
        />
      </span>
    </Link>
  );
}

function ProductThumb({
  src,
  name,
  className,
}: {
  src: string | null;
  name: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-surface-muted relative shrink-0 overflow-hidden rounded-xl",
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="7rem"
          className="object-cover"
          unoptimized={src.startsWith("/uploads/")}
        />
      ) : (
        <span className="text-text-secondary absolute inset-0 flex items-end p-3 text-xs font-medium">
          {name}
        </span>
      )}
    </div>
  );
}

function RecommendationCard({ product }: { product: CustomerProductSummary }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group focus-visible:ring-ring block focus-visible:ring-2 focus-visible:outline-none"
    >
      <ProductThumb
        src={product.imageUrl}
        name={product.name}
        className="aspect-square w-full"
      />
      <div className="mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-text-primary truncate text-xs font-semibold tracking-tight group-hover:underline">
            {product.name}
          </p>
          <p className="text-text-secondary mt-0.5 text-[0.6875rem]" data-numeric>
            {formatMoneyMinor(product.priceAmount)}
          </p>
        </div>
        <ChevronRight
          className="text-text-secondary group-hover:text-text-primary mt-0.5 size-3.5 shrink-0 transition-colors"
          strokeWidth={1.5}
          aria-hidden
        />
      </div>
    </Link>
  );
}

function getDisplayName(profile: CustomerProfileView): string {
  return (
    [profile.firstName, profile.lastName].filter(Boolean).join(" ") ||
    profile.email ||
    "Your account"
  );
}

function getProgress(status: string): number {
  switch (status) {
    case "PAID":
      return 35;
    case "FULFILLING":
      return 58;
    case "SHIPPED":
      return 82;
    case "COMPLETED":
      return 100;
    default:
      return 18;
  }
}
