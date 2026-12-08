export type NavIconName =
  "rates" | "banking" | "insurance" | "travel" | "about";

export type NavigationLink = {
  slug: string;
  label: string;
  url: string;
};

export type NavigationGroup = {
  slug: string;
  label?: string;
  items: NavigationLink[];
};

export type NavigationBase = {
  slug: string;
  label: string;
  icon?: NavIconName;
  url: string;
  order: number;
};

export type NavigationLinkItem = NavigationBase & {
  type: "link";
};

export type NavigationDropdownItem = NavigationBase & {
  type: "dropdown";
  groups: NavigationGroup[][];
};

export type NavigationItem = NavigationLinkItem | NavigationDropdownItem;

export type NavigationResponse = {
  data: NavigationItem[];
};
