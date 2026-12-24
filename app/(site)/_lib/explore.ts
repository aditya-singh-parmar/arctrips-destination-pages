/* What the living map shows for a town, an activity and the island: pins, sections and where to look. Server only. */
import type { LL } from "../../../ds/explore/map";
import type { Group, Spot } from "../../../ds/explore/types";
import type { Photo } from "../../../ds/cx";
import { activityById } from "./catalog";
import { activityPhotos, allTowns, getTown } from "./content";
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

/* ── The province and its regions ─────────────────────────────────────────── */

/** One entry of the list beside the map: a town, or a place in a town. */
export type Stop = { id: string; name: string; text?: string; photo?: Photo; at?: LL; href?: string; icon: string };
/** A section of that list: where the map goes, and what stands in it. */
export type Leg = { id: string; tab: string; name: string; text?: string; stops: Stop[]; /** The towns its two photographs come from. */ of: string[]; /** Or these, chosen by hand. */ photos?: Photo[]; max?: number; more?: { label: string; href: string } };

export const townStop = (id: string, text?: string): Stop => {
  const t = getTown(id)!;
  return { id: `town-${t.id}`, name: t.name, text: text ?? t.summary, photo: t.hero, at: t.at, href: route.destination(t), icon: "town" };
};

/** A place in a sentence: its own first one, or its activity when that runs long. */
const line = (p: Place) => {
  const b = p.blocks.find((x) => x.type === "paragraph"), s = b && "text" in b ? /^.*?[.!?](?=\s|$)/.exec(b.text)?.[0] : undefined;
  return s && s.length < 125 ? s : activityById.get(p.activity)?.name;
};

/** What to see in one town, an activity at a time, places with a photograph first. */
export function placeStops(id: string, n = 5): Stop[] {
  const L = getTown(id)!.activities.map((ta) => distinct(ta.places)), turn = Array.from({ length: Math.max(0, ...L.map((x) => x.length)) }, (_, i) => L.flatMap((x) => x.slice(i, i + 1))).flat();
  return distinct(turn).sort((a, b) => Number(!!b.photo) - Number(!!a.photo)).slice(0, n).map((p) => ({ id: spotId(p.activity, p.id) + `-${id}`, name: p.name, text: p.tag ?? line(p), photo: p.photo, at: p.at, icon: p.activity }));
}

/** Two photographs for a section, a town at a time, before any that its own rows show. */
export function legPhotos(l: Leg): Photo[] {
  if (l.photos) return l.photos;
  const rows = new Set(l.stops.flatMap((s) => s.photo?.src ?? []));
  const by = l.of.map((id) => {
    const t = getTown(id)!, L = [...t.activities.flatMap((ta) => activityPhotos(ta).slice(0, 4)), ...(t.hero ? [t.hero] : [])];
    return [...L.filter((p) => !rows.has(p.src)), ...L.filter((p) => rows.has(p.src))];
  });
  const turn = by.length > 1 ? Array.from({ length: 4 }, (_, i) => by.flatMap((x) => x.slice(i, i + 1))).flat() : by.flat();
  return turn.filter((p, i) => turn.findIndex((q) => q.src === p.src) === i).slice(0, 2);
}

export function legsExplorer(legs: Leg[]): { groups: Group[]; spots: Spot[] } {
  const spots = legs.flatMap((l) => l.stops).map((s): Spot => ({ id: s.id, name: s.name, icon: s.icon, at: s.at, tag: s.text, photo: s.photo && { src: s.photo.src, alt: s.photo.alt }, href: s.href }));
  const at = new Map(spots.map((s) => [s.id, s.at]));
  const groups = legs.map((l) => {
    const pins = l.stops.map((s) => s.id).filter((p) => at.get(p));
    return { id: l.id, pins, at: pins.map((p) => at.get(p)!), max: l.max };
  });
  return { groups, spots };
}

/** How busy a set of towns is, month by month: the middle of what their own records say. */
export const crowdsOf = (towns: Town[]): number[] => Array.from({ length: 12 }, (_, m) => {
  const L = towns.flatMap((t) => (t.seasons ? [t.seasons.crowds[m]] : []));
  return L.length ? Math.round(L.reduce<number>((s, v) => s + v, 0) / L.length) : 1;
});
