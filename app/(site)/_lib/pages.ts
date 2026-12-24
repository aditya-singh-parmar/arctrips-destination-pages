/* Every page the rebuild serves, enumerated from the records. The router, the static params and the URL test read this one table. */
import { allArticles, allDestinations, allItineraries, allTowns } from "./content";
import type { Article, Destination, Itinerary, Town, TownActivity } from "./model";
import { scopes, tiles, type Scope } from "./experiences";
import { route } from "./urls";

export type Page =
  | { t: "province" }
  | { t: "destinations-hub" }
  | { t: "guides-hub" }
  | { t: "region"; d: Destination }
  | { t: "town"; town: Town }
  | { t: "area"; d: Destination }
  | { t: "things-to-do"; town: Town }
  | { t: "activity"; town: Town; ta: TownActivity }
  | { t: "plan"; town: Town }
  | { t: "best-time"; town: Town }
  | { t: "article"; article: Article }
  | { t: "itineraries" }
  | { t: "itinerary"; trip: Itinerary }
  | { t: "experiences"; scope: Scope }
  | { t: "experience"; scope: Scope; id: string; name: string; article?: Article };

let table: Map<string, Page> | null = null;

export function pages(): Map<string, Page> {
  if (table) return table;
  const m = new Map<string, Page>();
  m.set(route.home(), { t: "province" });
  m.set(route.destinationsHub(), { t: "destinations-hub" });
  m.set(route.guidesHub(), { t: "guides-hub" });
  for (const d of allDestinations()) {
    if (d.kind === "region") m.set(route.destination(d), { t: "region", d });
    if (d.kind === "area") m.set(route.destination(d), { t: "area", d });
  }
  for (const town of allTowns()) {
    m.set(route.destination(town), { t: "town", town });
    if (town.activities.length) m.set(route.thingsToDo(town.id), { t: "things-to-do", town });
    for (const ta of town.activities) m.set(route.activity(town.id, ta.activity), { t: "activity", town, ta });
    if (town.planning.length || town.seasons) m.set(route.plan(town.id), { t: "plan", town });
    if (town.seasons) m.set(route.bestTime(town.id), { t: "best-time", town });
  }
  for (const article of allArticles()) m.set(route.article(article), { t: "article", article });
  m.set(route.itineraries(), { t: "itineraries" });
  for (const trip of allItineraries()) m.set(route.itinerary(trip.slug), { t: "itinerary", trip });
  for (const scope of scopes) {
    m.set(route.experiences(scope), { t: "experiences", scope });
    for (const tile of tiles(scope)) m.set(route.experience(scope, tile.id), { t: "experience", scope, id: tile.id, name: tile.name, article: tile.article });
  }
  table = m;
  return m;
}

export const pageFor = (path: string) => pages().get(path === "/" || path === "" ? route.home() : path);
