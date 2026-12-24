import type { Activity } from "./model";

/* Short names for the tabs beside the map, where every activity of a town has to fit. */
const TAB: Record<string, string> = { "whale-watching": "Whale watching", fishing: "Fishing", hiking: "Hiking", kayaking: "Kayaking", landmarks: "Landmarks", "mountain-biking": "Mountain biking", skiing: "Skiing" };
/** A name the town chose for itself ("Salmon and halibut fishing") stays; the catalog's own names get short. */
export const tabName = (activity: string, name: string) => (name === activityById.get(activity)?.name || activity !== "fishing" ? (TAB[activity] ?? name) : name);

/* The activity catalog. Restaurants are not an activity (D-50): a town's are its "Where to eat". */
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
  { id: "bear-watching", name: "Bear watching", section: "things-to-do", booking: "coming-soon" },
  { id: "landmarks", name: "Landmarks", section: "things-to-do", booking: "stays" },
  { id: "arts-and-history", name: "Arts and history", section: "things-to-do", booking: "stays" },
  { id: "trees", name: "Giant trees", section: "things-to-do", booking: "stays" },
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
  trees: "trees",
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
  restaurants: null,
};

/* Per-town overrides where the shared map is wrong for that town. Tofino, Ucluelet and Victoria name their tabs by
   catalog id, so they need none. */
export const TOWN_TAB_OVERRIDES: Record<string, Record<string, string | null>> = {
  "comox-valley": { parks: "beaches", water: "kayaking" },
  sooke: { parks: "beaches" },
};

/** Which tab of a town is its "Where to eat". */
export const EAT_TAB: Record<string, string> = { tofino: "restaurants", ucluelet: "restaurants", "saanich-oak-bay": "food" };

/** The row of a town's season calendar that speaks for an activity. */
export const SEASON_ROW: Record<string, RegExp> = {
  "whale-watching": /whale|geese|sea lions/i,
  fishing: /fish/i,
  hiking: /hik|falls|waterfall|trail|walk/i,
  beaches: /beach|swim|sidney spit/i,
  "mountain-biking": /bik|rail trail/i,
  skiing: /ski/i,
  "storm-watching": /storm/i,
  surfing: /surf/i,
  kayaking: /kayak|paddl/i,
  birding: /bird/i,
  lakes: /lake|swim/i,
  wineries: /wine/i,
  "sights-and-culture": /mural|market|garden|exhibition|lights|butchart/i,
  "bear-watching": /bear/i,
};
