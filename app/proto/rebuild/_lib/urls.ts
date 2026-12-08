/* Every URL is computed from a record (docs/rebuild.md section 4), never typed into a page.
   The prototype serves them under PROTO; `route()` gives the production path. */
import { activityById } from "./catalog";
import type { Article, Destination } from "./model";

export const PROTO = "/proto/rebuild";

const BC = "/canada/bc";

export const route = {
  home: () => `/destinations${BC}`,
  destinationsHub: () => "/destinations",
  guidesHub: () => "/travel-guides",
  search: () => "/search",
  destination(d: Destination): string {
    if (d.kind === "province") return `/destinations${BC}`;
    if (d.kind === "area" || d.kind === "subregion") return `/destinations${BC}/${d.parent}/${d.slug}`;
    return `/destinations${BC}/${d.slug}`;
  },
  thingsToDo: (town: string) => `/destinations${BC}/${town}/things-to-do`,
  activity(town: string, activity: string): string {
    const a = activityById.get(activity);
    if (!a || a.section === "things-to-do") return `/destinations${BC}/${town}/things-to-do/${activity}`;
    return `/${a.section}${BC}/${town}`;
  },
  plan: (town: string) => `/travel-guides${BC}/${town}`,
  bestTime: (town: string) => `/travel-guides${BC}/${town}/best-time-to-visit`,
  article(a: Pick<Article, "section" | "location" | "slug">): string {
    const where = a.location === "bc" ? "" : `/${a.location}`; // a province-wide guide has no town slot (R-1)
    if (a.section === "travel-guides") return `/travel-guides${BC}${where}/${a.slug}`;
    if (a.section === "fishing") return `/fishing/blog${BC}${where}/${a.slug}`;
    return `/blog/${a.section}${BC}${where}/${a.slug}`;
  },
  itineraries: () => `/travel-guides${BC}/itineraries`,
  /** Experiences for the province or a region: the things-to-do pattern of a town, one level up. */
  experiences: (scope: string) => (scope === "bc" ? `/destinations${BC}/things-to-do` : `/destinations${BC}/${scope}/things-to-do`),
  /** Whale watching, kayaking and fishing keep their PRD sections; everything else sits under things-to-do. */
  experience(scope: string, id: string): string {
    const where = scope === "bc" ? "" : `/${scope}`;
    if (id === "whale-watching" || id === "kayaking" || id === "fishing") return `/${id}${BC}${where}`;
    return `${route.experiences(scope)}/${id}`;
  },
  /** Version 2 of the province and Vancouver Island pages (Hermelie's designs, 2026-12-04), beside the approved version 1. */
  homeV2: () => `/v2/destinations${BC}`,
  vancouverIslandV2: () => `/v2/destinations${BC}/vancouver-island`,
  itinerary: (slug: string) => `/travel-guides${BC}/itineraries/${slug}`,
};

/** The prototype href for a production path. */
export const href = (path: string) => `${PROTO}${path === "/" ? "" : path}`;

/* Where each booking path sends a guest. Stays and Salmon Eye are outside this site. */
export const STAYS_URL = "https://arctrips.com/stays";
export const staysIn = (id: string) => (id === "bc" ? `${STAYS_URL}/canada/bc` : `${STAYS_URL}/canada/bc/${id}`);
export const SISTER_BRAND_URL = "https://arctrips.com/fishing";
