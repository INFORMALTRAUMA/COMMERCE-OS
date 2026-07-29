"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { MediaFrame } from "@/components/editorial";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { exploreNavConfig } from "@/config/explore-nav.config";
import type { CategoryTreeNode } from "@/features/catalog/types";
import { ExploreAccordion } from "@/features/navigation/components/explore-accordion";
import { usePlan } from "@/features/navigation/components/plan-provider";
import { buildExploreMenu } from "@/features/navigation/lib/build-explore-menu";
import { cn } from "@/lib/utils";

/**
 * The Plan — map and browse share one surface.
 *
 * Map: mosaic of departments (signature visual).
 * Browse: accordion discovery menu for mobile / hamburger.
 */
type PlanProps = {
  departments: CategoryTreeNode[];
};

function hasSomethingToBuy(node: CategoryTreeNode): boolean {
  return node.productCount > 0 || node.children.some(hasSomethingToBuy);
}

export function Plan({ departments }: PlanProps) {
  const { open, setOpen, mode, setMode } = usePlan();
  const pathname = usePathname();
  const [openAisle, setOpenAisle] = React.useState<string | null>(null);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  const menu = React.useMemo(
    () => buildExploreMenu(departments, exploreNavConfig),
    [departments],
  );

  const shown = departments.filter(hasSomethingToBuy);
  const leadIndex = shown.findIndex((department) =>
    Boolean(department.imageUrl),
  );
  const lead = leadIndex >= 0 ? shown[leadIndex] : shown[0];
  const rest = shown.filter(
    (_, index) => index !== (leadIndex >= 0 ? leadIndex : 0),
  );

  if (!lead && menu.departments.length === 0) {
    return null;
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="top"
        showCloseButton
        className="shadow-drawer gap-0 overflow-y-auto rounded-none border-b-0 p-0 data-[side=top]:h-dvh md:max-h-[86dvh] md:data-[side=top]:h-auto"
      >
        <SheetTitle className="sr-only">Shop</SheetTitle>

        <div className="mx-auto w-full max-w-(--chrome-max) px-(--chrome-pad) pt-5 pb-10 md:pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-eyebrow text-text-secondary uppercase">Shop</p>
              <p className="mt-1 text-body text-text-secondary">
                {mode === "map"
                  ? "The store as a map"
                  : "Browse by department and room"}
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Shop view"
              className="border-rule flex gap-1 border-b"
            >
              <ViewTab
                selected={mode === "map"}
                onSelect={() => setMode("map")}
              >
                Map
              </ViewTab>
              <ViewTab
                selected={mode === "browse"}
                onSelect={() => setMode("browse")}
              >
                Browse
              </ViewTab>
            </div>
          </div>

          {mode === "browse" ? (
            <div className="mt-8">
              <ExploreAccordion
                menu={menu}
                onNavigate={() => setOpen(false)}
              />
            </div>
          ) : lead ? (
            <>
              <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
                <DepartmentTile
                  department={lead}
                  lead
                  openAisle={openAisle}
                  onToggleAisle={setOpenAisle}
                />
                {rest.map((department) => (
                  <DepartmentTile
                    key={department.id}
                    department={department}
                    openAisle={openAisle}
                    onToggleAisle={setOpenAisle}
                  />
                ))}
              </div>

              <div className="border-rule mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t pt-4">
                <PlanLink href="/products">Everything in the shop</PlanLink>
                <PlanLink href="/categories">All departments</PlanLink>
                <PlanLink href="/products?sort=newest">New arrivals</PlanLink>
                <PlanLink href="/categories/archive-sale">Sale</PlanLink>
                <PlanLink href="/track">Track an order</PlanLink>
              </div>
            </>
          ) : (
            <div className="mt-8">
              <ExploreAccordion
                menu={menu}
                onNavigate={() => setOpen(false)}
              />
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ViewTab({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onSelect}
      className={cn(
        "relative min-h-11 cursor-pointer px-3 text-body transition-colors duration-(--dur-move) ease-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected
          ? "font-medium text-text-primary"
          : "text-text-secondary hover:text-text-primary",
      )}
    >
      {children}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-2 bottom-0 h-px origin-left bg-text-primary transition-transform duration-(--dur-move) ease-brand",
          selected ? "scale-x-100" : "scale-x-0",
        )}
      />
    </button>
  );
}

function PlanLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center text-body text-text-secondary underline-offset-4 transition-colors duration-(--dur-tap) ease-brand hover:text-text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      {children}
    </Link>
  );
}

type DepartmentTileProps = {
  department: CategoryTreeNode;
  lead?: boolean;
  openAisle: string | null;
  onToggleAisle: (id: string | null) => void;
};

function DepartmentTile({
  department,
  lead = false,
  openAisle,
  onToggleAisle,
}: DepartmentTileProps) {
  const aisles = department.children.filter(hasSomethingToBuy);
  const hasAisles = aisles.length > 0;
  const expanded = openAisle === department.id;

  return (
    <div className={cn(lead && "col-span-2 md:row-span-2")}>
      <Link
        href={`/categories/${department.slug}`}
        className="group block focus-visible:outline-none"
      >
        <MediaFrame
          src={department.imageUrl}
          alt={department.name}
          ratio={lead ? "editorial" : "portrait"}
          sizes={
            lead
              ? "(min-width: 768px) 42vw, 92vw"
              : "(min-width: 768px) 22vw, 46vw"
          }
          scrim="copy"
          fallbackLabel={department.name}
          className={cn(
            "transition-transform duration-(--dur-move) ease-brand group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-surface group-focus-visible:outline-none",
            lead && "md:aspect-[4/5]",
          )}
        >
          <span className="absolute inset-x-0 bottom-0 p-3 md:p-4">
            <span
              className={cn(
                "font-display font-semibold text-on-image",
                lead ? "text-section-title" : "text-body",
              )}
            >
              {department.name}
            </span>
          </span>
        </MediaFrame>
      </Link>

      {hasAisles ? (
        <>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={`aisle-${department.id}`}
            onClick={() => onToggleAisle(expanded ? null : department.id)}
            className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-caption text-text-secondary transition-colors duration-(--dur-tap) ease-brand hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {aisles.length} {aisles.length === 1 ? "aisle" : "aisles"}
            <ChevronDown
              className={cn(
                "size-4 transition-transform duration-(--dur-move) ease-brand",
                expanded && "rotate-180",
              )}
              aria-hidden
            />
          </button>
          {expanded ? (
            <ul id={`aisle-${department.id}`} className="border-t border-rule">
              {aisles.map((aisle) => (
                <li key={aisle.id}>
                  <Link
                    href={`/categories/${aisle.slug}`}
                    className="flex min-h-11 items-center border-b border-rule text-body text-text-secondary transition-colors duration-(--dur-tap) ease-brand hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {aisle.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
