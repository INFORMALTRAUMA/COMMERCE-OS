"use client";

import Link from "next/link";
import * as React from "react";

import type { ExploreIntentId } from "@/config/explore-nav.config";
import type {
  ExploreDepartment,
  ExploreLink,
  ExploreMenuModel,
} from "@/features/navigation/lib/build-explore-menu";
import { cn } from "@/lib/utils";

type ExplorePanelProps = {
  intentId: ExploreIntentId;
  menu: ExploreMenuModel;
  id: string;
  onNavigate?: () => void;
  contained?: boolean;
};

/**
 * Nike-inspired mega panel — typography columns packed flush.
 *
 * Bold headers, regular link lists, zero column gutters.
 * Columns hug content and sit left — they do not stretch across the chrome.
 */
export function ExplorePanel({
  intentId,
  menu,
  id,
  onNavigate,
  contained = false,
}: ExplorePanelProps) {
  return (
    <div
      id={id}
      role="region"
      aria-label={`${intentId} menu`}
      className="border-t border-rule bg-background"
    >
      <div
        className={cn(
          "w-full py-3 md:py-4",
          contained
            ? "px-0"
            : "mx-auto max-w-(--chrome-max) px-(--chrome-pad)",
        )}
      >
        {intentId === "shop" ? (
          <ShopPanel menu={menu} onNavigate={onNavigate} />
        ) : null}
        {intentId === "new" ? (
          <NewPanel menu={menu} onNavigate={onNavigate} />
        ) : null}
        {intentId === "featured" ? (
          <FeaturedPanel menu={menu} onNavigate={onNavigate} />
        ) : null}
        {intentId === "sale" ? (
          <SalePanel menu={menu} onNavigate={onNavigate} />
        ) : null}
        {intentId === "collections" ? (
          <CollectionsPanel menu={menu} onNavigate={onNavigate} />
        ) : null}
      </div>
    </div>
  );
}

function ShopPanel({
  menu,
  onNavigate,
}: {
  menu: ExploreMenuModel;
  onNavigate?: () => void;
}) {
  /** Lead departments become their own Nike-style columns. */
  const leadDepts = menu.departments.slice(0, 3);
  const moreDepts = menu.departments.slice(3);

  return (
    <Columns>
      <Column title="Featured">
        {menu.discovery.map((item) => (
          <NavLink
            key={item.id}
            href={item.href}
            label={item.label}
            onNavigate={onNavigate}
          />
        ))}
        {menu.collections.slice(0, 2).map((item) => (
          <NavLink
            key={item.id}
            href={item.href}
            label={item.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      {leadDepts.map((department) => (
        <DepartmentColumn
          key={department.id}
          department={department}
          onNavigate={onNavigate}
        />
      ))}

      {moreDepts.length > 0 ? (
        <Column title="More to shop">
          {moreDepts.map((department) => (
            <NavLink
              key={department.id}
              href={department.href}
              label={department.label}
              onNavigate={onNavigate}
            />
          ))}
          {menu.rooms.map((room) => (
            <NavLink
              key={room.id}
              href={room.href}
              label={room.label}
              onNavigate={onNavigate}
            />
          ))}
        </Column>
      ) : (
        <Column title="Shop by room">
          {menu.rooms.map((room) => (
            <NavLink
              key={room.id}
              href={room.href}
              label={room.label}
              onNavigate={onNavigate}
            />
          ))}
        </Column>
      )}
    </Columns>
  );
}

function NewPanel({
  menu,
  onNavigate,
}: {
  menu: ExploreMenuModel;
  onNavigate?: () => void;
}) {
  return (
    <Columns>
      <Column title="Featured">
        <NavLink
          href="/products?sort=newest"
          label="New arrivals"
          onNavigate={onNavigate}
        />
        {menu.discovery
          .filter((item) => item.id !== "new")
          .map((item) => (
            <NavLink
              key={item.id}
              href={item.href}
              label={item.label}
              onNavigate={onNavigate}
            />
          ))}
      </Column>

      <Column title="Shop new">
        {menu.departments.map((department) => (
          <NavLink
            key={department.id}
            href={department.href}
            label={department.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      <Column title="Collections">
        {menu.collections.map((item) => (
          <NavLink
            key={item.id}
            href={item.href}
            label={item.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      <Column title="Shop by room">
        {menu.rooms.map((room) => (
          <NavLink
            key={room.id}
            href={room.href}
            label={room.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>
    </Columns>
  );
}

function FeaturedPanel({
  menu,
  onNavigate,
}: {
  menu: ExploreMenuModel;
  onNavigate?: () => void;
}) {
  return (
    <Columns>
      <Column title="Highlights">
        {menu.featuredHighlights.map((item) => (
          <NavLink
            key={item.id}
            href={item.href}
            label={item.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      <Column title="Trending">
        {menu.discovery.map((item) => (
          <NavLink
            key={item.id}
            href={item.href}
            label={item.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      <Column title="Collections">
        {menu.collections.map((item) => (
          <NavLink
            key={item.id}
            href={item.href}
            label={item.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      <Column title="Shop by room">
        {menu.rooms.map((room) => (
          <NavLink
            key={room.id}
            href={room.href}
            label={room.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>
    </Columns>
  );
}

function SalePanel({
  menu,
  onNavigate,
}: {
  menu: ExploreMenuModel;
  onNavigate?: () => void;
}) {
  return (
    <Columns>
      <Column title="Sale">
        <NavLink
          href={menu.salePromo.href}
          label="Shop the archive"
          onNavigate={onNavigate}
        />
        <NavLink
          href={menu.salePromo.href}
          label={menu.salePromo.label}
          onNavigate={onNavigate}
        />
        {menu.discovery
          .filter((item) => item.id !== "sale")
          .map((item) => (
            <NavLink
              key={item.id}
              href={item.href}
              label={item.label}
              onNavigate={onNavigate}
            />
          ))}
      </Column>

      <Column title="On sale">
        {menu.departments.map((department) => (
          <NavLink
            key={department.id}
            href={department.href}
            label={department.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      <Column title="Collections">
        {menu.collections.map((item) => (
          <NavLink
            key={item.id}
            href={item.href}
            label={item.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>

      <Column title="Shop by room">
        {menu.rooms.map((room) => (
          <NavLink
            key={room.id}
            href={room.href}
            label={room.label}
            onNavigate={onNavigate}
          />
        ))}
      </Column>
    </Columns>
  );
}

function CollectionsPanel({
  menu,
  onNavigate,
}: {
  menu: ExploreMenuModel;
  onNavigate?: () => void;
}) {
  return (
    <Columns>
      {menu.collections.map((collection) => (
        <Column key={collection.id} title={collection.label}>
          <NavLink
            href={collection.href}
            label={`Shop ${collection.label.toLowerCase()}`}
            onNavigate={onNavigate}
          />
          {menu.discovery.slice(0, 2).map((item) => (
            <NavLink
              key={`${collection.id}-${item.id}`}
              href={item.href}
              label={item.label}
              onNavigate={onNavigate}
            />
          ))}
        </Column>
      ))}
    </Columns>
  );
}

function DepartmentColumn({
  department,
  onNavigate,
}: {
  department: ExploreDepartment;
  onNavigate?: () => void;
}) {
  return (
    <Column title={department.label}>
      {department.aisles.map((aisle) => (
        <NavLink
          key={aisle.id}
          href={aisle.href}
          label={aisle.label}
          onNavigate={onNavigate}
        />
      ))}
      <NavLink
        href={department.href}
        label={`Shop ${department.label}`}
        onNavigate={onNavigate}
      />
    </Column>
  );
}

function Columns({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-center gap-x-0 gap-y-3">
      {children}
    </div>
  );
}

function Column({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-36 shrink-0 flex-col gap-1 sm:w-40">
      <p className="text-[0.8125rem] font-semibold tracking-tight text-text-primary">
        {title}
      </p>
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  );
}

function NavLink({
  href,
  label,
  onNavigate,
}: {
  href: string;
  label: string;
  onNavigate?: () => void;
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        className={cn(
          "inline-flex py-0.5 text-[0.8125rem] font-normal leading-snug text-text-secondary",
          "transition-colors duration-(--dur-tap) ease-brand",
          "hover:text-text-primary",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        )}
      >
        {label}
      </Link>
    </li>
  );
}
