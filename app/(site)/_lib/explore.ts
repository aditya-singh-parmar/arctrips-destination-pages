/* What the living map shows for a town, an activity and the island: pins, sections and where to look. Server only. */
import type { LL } from "../../../ds/explore/map";
import type { Group, Spot } from "../../../ds/explore/types";
import { activityPhotos, allTowns } from "./content";
import type { Place, Town, TownActivity } from "./model";
import { route } from "./urls";

const km = (a: LL, b: LL) => Math.hypot((a[0] - b[0]) * 72, (a[1] - b[1]) * 111);
const ISLAND: LL[] = [[-128.45, 50.95], [-123.2, 48.25]];
export const spotId = (activity: string, place: string) => `${activity}-${place}`;

const placeSpot = (p: Place): Spot => ({ id: spotId(p.activity, p.id), name: p.name, icon: p.activity, at: p.at, tag: p.tag, photo: p.photo && { src: p.photo.src, alt: p.photo.alt } });

/** The other towns, so a reader can hop from one to the next on the map. */
export const townSpots = (not = ""): Spot[] => allTowns().filter((t) => t.id !== not && t.at).map((t) => ({ id: `town-${t.id}`, name: t.name, icon: "town", at: t.at, photo: t.hero && { src: t.hero.src, alt: t.hero.alt }, href: route.destination(t), town: true }));

/** One place per position: two activities at the same beach share a pin on the map. */
const distinct = (L: Place[]) => L.filter((p, i) => p.at && L.findIndex((q) => q.at && km(q.at, p.at!) < 0.12) === i);

/** Whale watching and fishing at the head of an island town open on the whole island (Sam): where the boats leave from
    says less than where the town is. From the next activity on, the map is close in. */
const AFLOAT = new Set(["whale-watching", "fishing"]);

/** A town's sections in reading order: its activities, with Where to eat last but above a closing Birdwatching (Sam). */
export function townSections(town: Town): TownActivity[] {
  const L = [...town.activities];
  if (town.eat) L.splice(L.at(-1)?.activity === "birding" ? L.length - 1 : L.length, 0, town.eat);
  return L;
}

export function townExplorer(town: Town): { groups: Group[]; spots: Spot[] } {
  const list = townSections(town);
  const spots: Spot[] = [], groups: Group[] = [];
  let leading = town.parent === "vancouver-island";
  for (const ta of list) {
    leading &&= AFLOAT.has(ta.activity);
    const here = distinct(ta.places), whole: Spot = { id: `all-${ta.activity}`, name: `${ta.name} from ${town.name}`, label: town.name, icon: ta.activity, at: town.at, photo: activityPhotos(ta)[0] && { src: activityPhotos(ta)[0].src, alt: activityPhotos(ta)[0].alt }, href: ta.activity === "restaurants" ? undefined : route.activity(town.id, ta.activity), cta: `More ${ta.name.toLowerCase()}` };
    if (leading || !here.length) {
      spots.push(whole);
      groups.push({ id: ta.activity, pins: [whole.id], at: leading ? ISLAND : [town.at!], max: leading ? undefined : 11.2, pad: leading ? 24 : undefined });
      continue;
    }
    spots.push(...ta.places.map(placeSpot));
    const near = here.filter((p) => km(p.at!, town.at!) < 20);
    groups.push({ id: ta.activity, pins: here.map((p) => spotId(ta.activity, p.id)), at: (near.length > 2 ? near : here).map((p) => p.at!) });
  }
  return { groups, spots };
}

export function activityExplorer(town: Town, ta: TownActivity): { groups: Group[]; spots: Spot[] } {
  const here = distinct(ta.places);
  return { spots: ta.places.map(placeSpot), groups: [{ id: "all", pins: here.map((p) => spotId(ta.activity, p.id)), at: here.map((p) => p.at!) }] };
}

/** An activity page has a map when it lists places we can point at; animals and seasons do not need one. */
export const hasMap = (ta: TownActivity) => distinct(ta.places).length > 1;
