import { PLACES } from "./island";

/* Hermelie's five regions of Vancouver Island. The Discover Vancouver Island data files its places under seven
   (Cowichan and the Gulf Islands stand alone there); here each place joins the one of the five it sits in. */
export const ISLAND_REGIONS = [
  { id: "north", name: "North" },
  { id: "north-central", name: "North Central" },
  { id: "central", name: "Central" },
  { id: "west-coast", name: "West Coast" },
  { id: "south", name: "South" },
] as const;

export type IslandRegionId = (typeof ISLAND_REGIONS)[number]["id"];

const FROM_DVI: Record<string, IslandRegionId> = {
  "north-island": "north",
  "north-central": "north-central",
  "central-island": "central",
  "pacific-rim": "west-coast",
  "south-island": "south",
  cowichan: "south",
};

/* The Gulf Islands, each by where it lies. */
const BY_NAME: Record<string, IslandRegionId> = {
  "Quadra Island": "north-central",
  "Cortes Island": "north-central",
  "Denman Island": "central",
  "Hornby Island": "central",
  "Newcastle Island": "central",
  "Salt Spring Island": "south",
};

export type MapPlace = { name: string; region: IslandRegionId; x: number; y: number; href?: string };

/** Every place Discover Vancouver Island pins, in Hermelie's regions. `href` decides which place links where; `guided` says Discover Vancouver Island has a guide for it. */
export function islandPlaces(href: (name: string, region: IslandRegionId, guided: boolean) => string | undefined): MapPlace[] {
  return PLACES.map((p) => {
    const region = BY_NAME[p.name] ?? FROM_DVI[p.region];
    return { name: p.name, region, x: p.x, y: p.y, href: href(p.name, region, Boolean(p.page)) };
  });
}
