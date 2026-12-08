/* Every page the rebuild serves, enumerated from the records. The router, the static params and the URL test read this one table. */
import { activityById } from "./catalog";
import { allArticles, allDestinations, allItineraries, allTowns, getTown } from "./content";
import type { Destination, Itinerary, Town, TownActivity } from "./model";
import { scopes, tiles, type Experience } from "./experiences";
import type { ArticleWithBody } from "./content";
import { route } from "./urls";

export type Page =
  | { t: "province" }
  | { t: "destinations-hub" }
  | { t: "guides-hub" }
  | { t: "search" }
  | { t: "region"; d: Destination }
  | { t: "town"; town: Town }
  | { t: "area"; d: Destination }
  | { t: "things-to-do"; town: Town }
  | { t: "activity"; town: Town; ta: TownActivity }
  | { t: "plan"; town: Town }
  | { t: "best-time"; town: Town }
  | { t: "article"; article: ArticleWithBody }
  | { t: "itineraries" }
  | { t: "itinerary"; trip: Itinerary }
  | { t: "subregion"; d: Destination }
  | { t: "experiences"; scope: Experience["scope"] }
  | { t: "experience"; scope: Experience["scope"]; id: string; name: string; e?: Experience }
  | { t: "province-v2" }
  | { t: "vancouver-island-v2" };

let table: Map<string, Page> | null = null;

export function pages(): Map<string, Page> {
  if (table) return table;
  const m = new Map<string, Page>();
  m.set(route.home(), { t: "province" });
  m.set(route.destinationsHub(), { t: "destinations-hub" });
  m.set(route.guidesHub(), { t: "guides-hub" });
  m.set(route.search(), { t: "search" });
  for (const d of allDestinations()) {
    if (d.kind === "region") m.set(route.destination(d), { t: "region", d });
    if (d.kind === "area") m.set(route.destination(d), { t: "area", d });
    if (d.kind === "subregion") m.set(route.destination(d), { t: "subregion", d });
  }
  for (const town of allTowns()) {
    m.set(route.destination(town), { t: "town", town });
    if (town.activities.length) m.set(route.thingsToDo(town.id), { t: "things-to-do", town });
    for (const ta of town.activities) if (activityById.has(ta.activity)) m.set(route.activity(town.id, ta.activity), { t: "activity", town, ta });
    if (town.planning.length || town.seasons) m.set(route.plan(town.id), { t: "plan", town });
    if (town.seasons) m.set(route.bestTime(town.id), { t: "best-time", town });
  }
  for (const article of allArticles()) m.set(route.article(article), { t: "article", article });
  m.set(route.itineraries(), { t: "itineraries" });
  for (const trip of allItineraries()) m.set(route.itinerary(trip.slug), { t: "itinerary", trip });
  m.set(route.homeV2(), { t: "province-v2" });
  m.set(route.vancouverIslandV2(), { t: "vancouver-island-v2" });
  for (const scope of scopes) {
    m.set(route.experiences(scope), { t: "experiences", scope });
    for (const tile of tiles(scope)) m.set(route.experience(scope, tile.id), { t: "experience", scope, id: tile.id, name: tile.name, e: tile.experience });
  }
  table = m;
  return m;
}

export const pageFor = (path: string) => pages().get(path === "/" || path === "" ? route.home() : path);
export const townFor = getTown;
