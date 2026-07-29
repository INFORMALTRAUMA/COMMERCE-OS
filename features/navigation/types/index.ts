export type NavigationPlacement = "HEADER" | "FOOTER" | "MOBILE";

export type NavigationItemView = {
  id: string;
  parentId: string | null;
  label: string;
  href: string;
  sortOrder: number;
  visible: boolean;
  openInNewTab: boolean;
  iconKey: string | null;
  children: NavigationItemView[];
  updatedAt: string;
};

export type NavigationMenuDraftView = {
  id: string;
  storeId: string;
  placement: NavigationPlacement;
  publishedAt: string | null;
  hasUnpublishedChanges: boolean;
  items: NavigationItemView[];
  updatedAt: string;
};

export type PublishedNavigationView = {
  placement: NavigationPlacement;
  publishedAt: string | null;
  items: NavigationItemView[];
  isFallback: boolean;
};
