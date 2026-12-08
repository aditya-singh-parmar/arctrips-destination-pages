import type { Activity } from "./model";

/* The activity catalog, docs/rebuild.md section 3 (R-3: the starting list). Owner-managed in /admin. */
export const ACTIVITIES: Activity[] = [
  { id: "hiking", name: "Hiking and trails", section: "things-to-do", booking: "stays" },
  { id: "beaches", name: "Beaches", section: "things-to-do", booking: "stays" },
  { id: "whale-watching", name: "Wildlife and whale watching", section: "whale-watching", booking: "coming-soon" },
  { id: "fishing", name: "Fishing", section: "fishing", booking: "sister-brand" },
  { id: "kayaking", name: "Kayaking and paddling", section: "kayaking", booking: "coming-soon" },
  { id: "storm-watching", name: "Storm watching", section: "things-to-do", booking: "stays" },
  { id: "surfing", name: "Surfing", section: "things-to-do", booking: "stays" },
  { id: "skiing", name: "Skiing and snowboarding", section: "things-to-do", booking: "stays" },
  { id: "mountain-biking", name: "Mountain biking and cycling", section: "things-to-do", booking: "stays" },
  { id: "lakes", name: "Lakes and swimming", section: "things-to-do", booking: "stays" },
  { id: "wineries", name: "Wineries", section: "things-to-do", booking: "stays" },
  { id: "sights-and-culture", name: "Sights and culture", section: "things-to-do", booking: "stays" },
  /* Tofino and Ucluelet's own pages, carried over from the static site (D-36). */
  { id: "birding", name: "Birding", section: "things-to-do", booking: "stays" },
  { id: "restaurants", name: "Restaurants", section: "things-to-do", booking: "stays" },
];

export const activityById = new Map(ACTIVITIES.map((a) => [a.id, a]));

/* Migration map: today's free-form town tabs onto the catalog (rebuild.md section 3).
   null means the tab becomes a guide, not an activity (markets, food: Herm). */
export const TAB_TO_ACTIVITY: Record<string, string | null> = {
  "wildlife-water": "whale-watching",
  "water-wildlife": "whale-watching",
  whales: "whale-watching",
  birding: "whale-watching",
  water: "whale-watching",
  "harbour-islands": "sights-and-culture",
  "parks-trails": "hiking",
  "parks-hikes": "hiking",
  "trails-views": "hiking",
  hiking: "hiking",
  walking: "hiking",
  mountains: "hiking",
  trees: "hiking",
  "caves-falls-forests": "hiking",
  parks: "hiking",
  beaches: "beaches",
  coast: "beaches",
  outdoors: "beaches",
  "waterfront-outdoors": "beaches",
  kayaking: "kayaking",
  fishing: "fishing",
  skiing: "skiing",
  winter: "skiing",
  biking: "mountain-biking",
  "rail-trails": "mountain-biking",
  "lake-days": "lakes",
  lakes: "lakes",
  wineries: "wineries",
  "south-okanagan": "wineries",
  gardens: "sights-and-culture",
  sights: "sights-and-culture",
  landmarks: "sights-and-culture",
  culture: "sights-and-culture",
  "murals-arts": "sights-and-culture",
  "museums-family": "sights-and-culture",
  "summer-sights": "sights-and-culture",
  "village-day-trips": "sights-and-culture",
  "arts-food": "sights-and-culture",
  waterfront: "sights-and-culture",
  "golf-riding-local": "sights-and-culture",
  "climbing-water-sports": "sights-and-culture",
  "markets-family": null,
  "markets-food-fun": null,
  markets: null,
  food: null,
};

/* Per-town overrides where the shared map is wrong for that town. */
export const TOWN_TAB_OVERRIDES: Record<string, Record<string, string | null>> = {
  "comox-valley": { parks: "beaches", water: "kayaking" },
  /* Tofino and Ucluelet name their tabs by catalog id: one tab, one activity page, at the URL it had (D-36). */
  tofino: Object.fromEntries(["beaches", "hiking", "surfing", "storm-watching", "whale-watching", "birding", "kayaking", "fishing", "restaurants"].map((id) => [id, id])),
  ucluelet: Object.fromEntries(["beaches", "hiking", "storm-watching", "whale-watching", "kayaking", "fishing", "restaurants"].map((id) => [id, id])),
  sooke: { parks: "beaches" },
};
