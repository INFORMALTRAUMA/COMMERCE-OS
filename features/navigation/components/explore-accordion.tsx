"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import type { ExploreMenuModel } from "@/features/navigation/lib/build-explore-menu";
import { cn } from "@/lib/utils";

type ExploreAccordionProps = {
  menu: ExploreMenuModel;
  onNavigate?: () => void;
};

/**
 * Mobile explore accordion — intent first, categories nested under Shop.
 */
export function ExploreAccordion({ menu, onNavigate }: ExploreAccordionProps) {
  const [openId, setOpenId] = React.useState<string | null>("shop");

  return (
    <div className="space-y-8">
      <section aria-label="Browse">
        <p className="text-eyebrow text-text-secondary uppercase">Browse</p>
        <ul className="mt-3 border-t border-rule">
          {menu.intents.map((intent) => {
            const expanded = openId === intent.id;
            const panelId = `mobile-intent-${intent.id}`;

            return (
              <li key={intent.id} className="border-b border-rule">
                <div className="flex items-stretch">
                  <Link
                    href={intent.href}
                    onClick={onNavigate}
                    className="flex min-h-12 flex-1 items-center px-1 text-body font-medium text-text-primary transition-colors duration-(--dur-move) ease-brand hover:bg-nav-hover focus-visible:bg-nav-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {intent.label}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    aria-label={
                      expanded
                        ? `Collapse ${intent.label}`
                        : `Expand ${intent.label}`
                    }
                    onClick={() => setOpenId(expanded ? null : intent.id)}
                    className="inline-flex size-12 cursor-pointer items-center justify-center text-text-secondary transition-colors duration-(--dur-move) ease-brand hover:bg-nav-hover hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform duration-(--dur-drawer) ease-brand",
                        expanded && "rotate-180",
                      )}
                      aria-hidden
                    />
                  </button>
                </div>

                <div
                  id={panelId}
                  role="region"
                  aria-hidden={!expanded}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-(--dur-drawer) ease-brand",
                    expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div
                    className="overflow-hidden"
                    inert={expanded ? undefined : true}
                  >
                    <div className="space-y-4 px-1 pt-1 pb-4">
                      {intent.id === "shop" ? (
                        <>
                          <div>
                            <p className="text-caption tracking-wide text-text-secondary uppercase">
                              Categories
                            </p>
                            <ul className="mt-1">
                              {menu.departments.map((department) => (
                                <li key={department.id}>
                                  <Link
                                    href={department.href}
                                    onClick={onNavigate}
                                    className="flex min-h-11 items-center text-body font-medium text-text-primary transition-colors duration-(--dur-move) ease-brand hover:text-text-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                  >
                                    {department.label}
                                  </Link>
                                  {department.aisles.length > 0 ? (
                                    <ul className="mb-2 pl-3">
                                      {department.aisles.map((aisle) => (
                                        <li key={aisle.id}>
                                          <Link
                                            href={aisle.href}
                                            onClick={onNavigate}
                                            className="flex min-h-9 items-center text-caption text-text-secondary transition-colors duration-(--dur-move) ease-brand hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                          >
                                            {aisle.label}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-caption tracking-wide text-text-secondary uppercase">
                              Shop by room
                            </p>
                            <ul className="mt-1">
                              {menu.rooms.map((room) => (
                                <li key={room.id}>
                                  <Link
                                    href={room.href}
                                    onClick={onNavigate}
                                    className="flex min-h-11 items-center text-body text-text-secondary transition-colors duration-(--dur-move) ease-brand hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                  >
                                    {room.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </>
                      ) : null}

                      {intent.id === "new" ? (
                        <ul>
                          <li>
                            <Link
                              href="/products?sort=newest"
                              onClick={onNavigate}
                              className="flex min-h-11 items-center text-body font-medium text-text-primary"
                            >
                              All new arrivals
                            </Link>
                          </li>
                          {menu.departments.slice(0, 6).map((department) => (
                            <li key={department.id}>
                              <Link
                                href={department.href}
                                onClick={onNavigate}
                                className="flex min-h-11 items-center text-body text-text-secondary hover:text-text-primary"
                              >
                                {department.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {intent.id === "featured" ? (
                        <ul>
                          {menu.featuredHighlights.map((item) => (
                            <li key={item.id}>
                              <Link
                                href={item.href}
                                onClick={onNavigate}
                                className="flex min-h-12 flex-col justify-center"
                              >
                                <span className="text-body font-medium text-text-primary">
                                  {item.label}
                                </span>
                                {item.description ? (
                                  <span className="text-caption text-text-secondary">
                                    {item.description}
                                  </span>
                                ) : null}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {intent.id === "sale" ? (
                        <ul>
                          <li>
                            <Link
                              href={menu.salePromo.href}
                              onClick={onNavigate}
                              className="flex min-h-12 flex-col justify-center"
                            >
                              <span className="text-body font-medium text-text-primary">
                                {menu.salePromo.label}
                              </span>
                              <span className="text-caption text-text-secondary">
                                {menu.salePromo.description}
                              </span>
                            </Link>
                          </li>
                        </ul>
                      ) : null}

                      {intent.id === "collections" ? (
                        <ul>
                          {menu.collections.map((item) => (
                            <li key={item.id}>
                              <Link
                                href={item.href}
                                onClick={onNavigate}
                                className="flex min-h-12 flex-col justify-center"
                              >
                                <span className="text-body font-medium text-text-primary">
                                  {item.label}
                                </span>
                                {item.description ? (
                                  <span className="text-caption text-text-secondary">
                                    {item.description}
                                  </span>
                                ) : null}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
