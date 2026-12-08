/* Navigation lines 2 and 3 (docs/rebuild.md section 5), computed from the tree. No page types its own. */
import type { BreadcrumbItem } from "@arctrips/ui/navigation";
import { activityById } from "./catalog";
import { ancestry, getTown } from "./content";
import { href, route } from "./urls";

export type PageTab = { id: string; label: string; href: string };

/** British Columbia / Vancouver Island / Sidney / ...page. A region shows only with inBreadcrumb. Canada never shows (D-5). */
export function trail(destinationId: string, tail: BreadcrumbItem[] = []): BreadcrumbItem[] {
  const chain = ancestry(destinationId);
  const crumbs: BreadcrumbItem[] = chain
    .filter((d, i) => d.kind !== "region" || d.inBreadcrumb || (i === chain.length - 1 && !tail.length))
    .map((d) => ({ label: d.name, href: href(route.destination(d)) }));
  const items = [...crumbs, ...tail];
  const last = items[items.length - 1];
  return [...items.slice(0, -1), { label: last.label }];
}

export const PROVINCE_TABS: PageTab[] = [
  { id: "overview", label: "Overview", href: href(route.home()) },
  { id: "regions", label: "Regions", href: `${href(route.home())}#regions` },
  { id: "getting-around", label: "Getting around", href: `${href(route.home())}#getting-around` },
  { id: "plan", label: "Plan your trip", href: `${href(route.home())}#plan` },
];

export function regionTabs(regionPath: string): PageTab[] {
  const base = href(regionPath);
  return [
    { id: "overview", label: "Overview", href: base },
    { id: "towns", label: "Towns", href: `${base}#towns` },
    { id: "guides", label: "Travel guides", href: `${base}#guides` },
    { id: "plan", label: "Plan your trip", href: `${base}#plan` },
  ];
}

/** Town line 3: Overview, Things to do, Plan your trip. Things to do is dropped while the town has no activities. */
export function townTabs(townId: string): PageTab[] {
  const town = getTown(townId);
  const tabs: PageTab[] = [{ id: "overview", label: "Overview", href: href(route.destination(town!)) }];
  if (town && town.activities.length) tabs.push({ id: "things-to-do", label: "Things to do", href: href(route.thingsToDo(townId)) });
  if (town && (town.planning.length || town.seasons)) tabs.push({ id: "plan", label: "Plan your trip", href: href(route.plan(townId)) });
  return tabs;
}

/** Activity line 3: the town's own activities, in the town's order. */
export function activityTabs(townId: string): PageTab[] {
  const town = getTown(townId);
  return (town?.activities ?? []).map((ta) => ({
    id: ta.activity,
    label: activityById.get(ta.activity)?.name ?? ta.activity,
    href: href(route.activity(townId, ta.activity)),
  }));
}

export function planTabs(townId: string): PageTab[] {
  return [
    { id: "plan", label: "Plan your trip", href: href(route.plan(townId)) },
    { id: "best-time", label: "Best time to visit", href: href(route.bestTime(townId)) },
    { id: "itineraries", label: "Itineraries", href: `${href(route.plan(townId))}#itineraries` },
    { id: "guides", label: "Guides", href: `${href(route.plan(townId))}#guides` },
  ];
}
