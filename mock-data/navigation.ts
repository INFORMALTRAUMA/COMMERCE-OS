import type { NavItemSeed } from "./types";

/**
 * Header navigation — a short row of merchant shortcuts, nothing more.
 *
 * A "Shop" parent listing every department used to sit at the top of this list
 * and is gone: the header's own Shop control opens the department map, so the
 * seed was duplicating it and putting two "Shop" affordances in one bar. Depth
 * belongs to the map. The header carries the two or three edits a merchant wants
 * a shopper to see immediately.
 */
export const headerNavigation: NavItemSeed[] = [
  {
    label: "Gifting",
    href: "/categories/gifting",
    sortOrder: 0,
    visible: true,
    iconKey: "heart",
  },
  {
    label: "Archive Sale",
    href: "/categories/archive-sale",
    sortOrder: 1,
    visible: true,
    iconKey: "tags",
  },
];

/**
 * Footer navigation — grouped, not flat.
 *
 * The footer renders a parent as a semibold heading and its children as
 * secondary links, which is the whole type hierarchy of that component. A flat
 * list gives every link heading weight and one grid cell each, so the footer
 * ends up tall, loud and empty. Grouping is what makes it read as a footer.
 */
export const footerNavigation: NavItemSeed[] = [
  {
    label: "Shop",
    href: "/products",
    sortOrder: 0,
    visible: true,
    children: [
      { label: "All products", href: "/products", sortOrder: 0, visible: true },
      {
        label: "Departments",
        href: "/categories",
        sortOrder: 1,
        visible: true,
      },
      {
        label: "Archive Sale",
        href: "/categories/archive-sale",
        sortOrder: 2,
        visible: true,
      },
    ],
  },
  {
    label: "Help",
    href: "/track",
    sortOrder: 1,
    visible: true,
    children: [
      { label: "Track an order", href: "/track", sortOrder: 0, visible: true },
      { label: "Your account", href: "/account", sortOrder: 1, visible: true },
    ],
  },
  {
    label: "Follow",
    href: "https://instagram.com/kilnandcotton",
    sortOrder: 2,
    visible: true,
    children: [
      {
        label: "Instagram",
        href: "https://instagram.com/kilnandcotton",
        sortOrder: 0,
        visible: true,
        openInNewTab: true,
      },
    ],
  },
];

/** Bottom navigation — four thumb-sized targets covering the full shopper loop. */
export const mobileNavigation: NavItemSeed[] = [
  {
    label: "Home",
    href: "/",
    sortOrder: 0,
    visible: true,
    iconKey: "home",
  },
  {
    label: "Shop",
    href: "/categories",
    sortOrder: 1,
    visible: true,
    iconKey: "store",
  },
  {
    label: "Cart",
    href: "/cart",
    sortOrder: 2,
    visible: true,
    iconKey: "shopping-cart",
  },
  {
    label: "You",
    href: "/account",
    sortOrder: 3,
    visible: true,
    iconKey: "user-round",
  },
];

export const navigation = {
  HEADER: headerNavigation,
  FOOTER: footerNavigation,
  MOBILE: mobileNavigation,
} as const;
