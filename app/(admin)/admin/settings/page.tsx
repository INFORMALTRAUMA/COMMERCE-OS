import Link from "next/link";

import { Button } from "@/components/ui/button";

const CARDS = [
  {
    title: "Store settings",
    description:
      "Business details, contact, hours, tax, shipping, currency, and email",
    href: "/admin/settings/store",
  },
  {
    title: "Team",
    description: "Who can sign in and what they can change",
    href: "/admin/roles",
  },
] as const;

/**
 * Admin settings hub — organised for non-technical business owners.
 */
export default function AdminSettingsPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <h1 className="text-page-title font-semibold text-text-primary">
          Settings
        </h1>
        <p className="text-body text-text-secondary">
          Manage how your store looks, operates, and talks to customers.
        </p>
      </div>
      <ul className="space-y-0 border-t border-rule">
        {CARDS.map((card) => (
          <li
            key={card.href}
            className="border-b border-rule py-5"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-text-primary">{card.title}</p>
                <p className="text-caption text-text-secondary">
                  {card.description}
                </p>
              </div>
              <Button asChild className="min-h-11">
                <Link href={card.href}>Open</Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
