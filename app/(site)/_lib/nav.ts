/* The breadcrumb and the activity row, computed from the records. No page types its own. */
import type { Crumb as BreadcrumbItem } from "../../../ds/components/Navigation";
import { ancestry, getTown } from "./content";
import { tabName } from "./catalog";
import { route } from "./urls";

export type PageTab = { id: string; label: string; href: string };

/** British Columbia / Vancouver Island / Sidney / ...page. A region shows only with inBreadcrumb. Canada never shows (D-5). */
export function trail(destinationId: string, tail: BreadcrumbItem[] = []): BreadcrumbItem[] {
  const chain = ancestry(destinationId);
  const crumbs: BreadcrumbItem[] = chain
    .filter((d, i) => d.kind !== "region" || d.inBreadcrumb || (i === chain.length - 1 && !tail.length))
    .map((d) => ({ label: d.name, href: route.destination(d) }));
  const items = [...crumbs, ...tail];
  const last = items[items.length - 1];
  return [...items.slice(0, -1), { label: last.label }];
}

/** The town's activities, in the town's order. */
export function activityTabs(townId: string): PageTab[] {
  const town = getTown(townId);
  return (town?.activities ?? []).map((ta) => ({
    id: ta.activity,
    label: tabName(ta.activity, ta.name),
    href: route.activity(townId, ta.activity),
  }));
}
