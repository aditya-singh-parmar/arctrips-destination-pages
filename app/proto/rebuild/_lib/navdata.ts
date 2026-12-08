/* What the navigation options need to know about the tree, computed once on the server and handed to the
   client header. Every href comes from route(); nothing here is typed by hand. */
import { activityById } from "./catalog";
import { allTowns, areasIn, regions, townsIn } from "./content";
import { href, route, staysIn } from "./urls";

export type MenuLink = { label: string; href: string };

export type TownMenu = {
  id: string;
  name: string;
  href: string;
  /** Pages that count as the overview: the town and its areas. */
  overview: string[];
  thingsToDo?: { href: string; items: MenuLink[] };
  plan?: { href: string; items: MenuLink[] };
  stays: string;
};

export type TownLink = MenuLink & { thumb?: string };

export type RegionMenu = { id: string; name: string; href: string; towns: TownLink[] };

/** A 96px square of the town's hero: Cloudinary crops on request, local heroes have a resized copy beside them (thumb-<file>). */
function thumb(src?: string): string | undefined {
  if (!src) return undefined;
  if (src.includes("res.cloudinary.com")) return src.replace(/w_\d+,h_\d+/, "w_96,h_96");
  return src.replace(/\/([^/]+)$/, "/thumb-$1");
}

export type NavData = { regions: RegionMenu[]; towns: Record<string, TownMenu> };

export function navData(): NavData {
  const towns: Record<string, TownMenu> = {};
  for (const t of allTowns()) {
    const ttd = t.activities.length
      ? {
          href: href(route.thingsToDo(t.id)),
          items: t.activities.filter((a) => activityById.has(a.activity)).map((a) => ({ label: activityById.get(a.activity)!.name, href: href(route.activity(t.id, a.activity)) })),
        }
      : undefined;
    const plan =
      t.planning.length || t.seasons
        ? {
            href: href(route.plan(t.id)),
            items: [
              { label: "Plan your trip", href: href(route.plan(t.id)) },
              ...(t.seasons ? [{ label: "Best time to visit", href: href(route.bestTime(t.id)) }] : []),
              { label: "Itineraries", href: `${href(route.plan(t.id))}#itineraries` },
            ],
          }
        : undefined;
    towns[t.id] = {
      id: t.id,
      name: t.name,
      href: href(route.destination(t)),
      overview: [href(route.destination(t)), ...areasIn(t.id).map((a) => href(route.destination(a)))],
      thingsToDo: ttd,
      plan,
      stays: staysIn(t.id),
    };
  }
  return {
    regions: regions().map((r) => ({
      id: r.id,
      name: r.name,
      href: href(route.destination(r)),
      towns: townsIn(r.id).map((t) => ({ label: t.name, href: href(route.destination(t)), thumb: thumb(t.hero?.src) })),
    })),
    towns,
  };
}
