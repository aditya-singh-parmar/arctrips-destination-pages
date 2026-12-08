import type { LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  /** A count or short status after the label. */
  badge?: string;
  /** What a screen reader says for the badge, for example "2 waiting on you". Defaults to the badge text. */
  badgeLabel?: string;
  /** Draws the badge as an amber pill (the item needs the reader). Without it the badge is plain text. */
  attention?: boolean;
  /** A 20px icon before the label. Required for items in a collapsed SideNav. */
  icon?: LucideIcon;
};
export type NavGroup = {
  label: string;
  items: NavItem[];
  /** Keeps the group's name for screen readers and drops the visible heading, for a rail of one flat list. */
  hideLabel?: boolean;
};

/** Exact match, or the item is a parent path of activeHref. The longest match wins, so exactly one item is current. */
export function currentHref(groups: readonly NavGroup[], activeHref: string): string | undefined {
  const matches = groups
    .flatMap((g) => g.items)
    .map((i) => i.href)
    .filter((href) => href === activeHref || (href !== "/" && activeHref.startsWith(`${href}/`)));
  return matches.sort((a, b) => b.length - a.length)[0];
}
