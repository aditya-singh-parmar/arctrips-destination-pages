/* Vancouver Island by its seven regions: the towns with a page, and other places worth exploring. Server only. */
import type { FrameRegion } from "../../../ds/explore/IslandFrame";
import type { LL } from "../../../ds/explore/map";
import type { Spot } from "../../../ds/explore/types";
import { getTown } from "./content";
import { route } from "./urls";

type Entry = string | { name: string; town?: string; at?: LL };

/* Order within a region is the order you travel. A name with a `town` is covered on that town's page. */
export const REGIONS: { id: string; name: string; box: LL[]; list: Entry[] }[] = [
  { id: "west-coast", name: "West Coast", box: [[-126.55, 48.7], [-124.55, 49.6]], list: ["tofino", "ucluelet", { name: "Bamfield", at: [-125.1375, 48.8335] }] },
  { id: "south", name: "South", box: [[-124.8, 48.3], [-123.2, 49.05]], list: ["victoria", "saanich-oak-bay", "sidney", "sooke", "port-renfrew"] },
  { id: "cowichan", name: "Cowichan Valley", box: [[-124.25, 48.6], [-123.45, 49.05]], list: ["shawnigan-lake", "chemainus", { name: "Duncan", at: [-123.7079, 48.7787] }, { name: "Lake Cowichan", at: [-124.054, 48.8258] }, { name: "Ladysmith", at: [-123.8167, 48.9975] }] },
  { id: "central", name: "Central", box: [[-124.95, 49.0], [-123.7, 49.55]], list: ["nanaimo", "nanoose", "parksville", { name: "Qualicum Beach", town: "parksville", at: [-124.4333, 49.35] }, { name: "Port Alberni", at: [-124.8055, 49.2339] }, { name: "Deep Bay", at: [-124.73, 49.463] }] },
  { id: "north-central", name: "North Central", box: [[-127.5, 49.45], [-124.75, 50.45]], list: ["comox-valley", { name: "Courtenay", town: "comox-valley", at: [-124.9936, 49.6877] }, { name: "Comox", town: "comox-valley", at: [-124.9283, 49.6735] }, { name: "Cumberland", town: "comox-valley", at: [-125.0261, 49.6206] }, "mount-washington", "campbell-river", { name: "Quadra Island", town: "campbell-river", at: [-125.2, 50.2] }, { name: "Cortes Island", at: [-124.98, 50.1] }, { name: "Gold River", at: [-126.0506, 49.7776] }, { name: "Tahsis", at: [-126.6619, 49.9203] }, { name: "Zeballos", at: [-126.8455, 49.9817] }, { name: "Sayward", at: [-125.9598, 50.383] }] },
  { id: "north", name: "North", box: [[-128.3, 50.05], [-126.3, 50.95]], list: ["telegraph-cove", "port-mcneill", "port-hardy", { name: "Alert Bay", at: [-126.9312, 50.5857] }, { name: "Port Alice", at: [-127.4866, 50.4269] }] },
  { id: "gulf-islands", name: "Gulf Islands", box: [[-124.95, 48.7], [-123.2, 49.65]], list: [{ name: "Salt Spring Island", town: "sidney", at: [-123.5089, 48.8167] }, { name: "Gabriola Island", town: "nanaimo", at: [-123.79, 49.155] }, { name: "Thetis Island", town: "chemainus", at: [-123.68, 49.0] }, { name: "Denman Island", at: [-124.8, 49.55] }, { name: "Hornby Island", at: [-124.667, 49.53] }] },
];

export const ISLAND_BOX: LL[] = [[-128.35, 50.85], [-123.25, 48.3]];

export function islandFrame(): { regions: FrameRegion[]; spots: Spot[] } {
  const spots: Spot[] = [];
  const regions = REGIONS.map((r) => ({
    id: r.id,
    name: r.name,
    box: r.box,
    towns: r.list.flatMap((e) => {
      const own = typeof e === "string" ? getTown(e) : undefined;
      if (typeof e === "string" && !own) return [];
      const name = typeof e === "string" ? own!.name : e.name, at = typeof e === "string" ? own!.at : e.at;
      const town = own ?? (typeof e === "object" && e.town ? getTown(e.town) : undefined);
      const id = `i-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`, href = town ? route.destination(town) : undefined;
      spots.push({ id, name, icon: "town", at, town: true, quiet: !own, href, cta: href ? `Explore ${town!.name}` : undefined, tag: href ? undefined : "Worth exploring", photo: own?.hero && { src: own.hero.src, alt: own.hero.alt } });
      return [{ name, href, spot: id }];
    }),
  }));
  return { regions, spots };
}

/** What a region is called on its own: "South Island", "West Coast". */
export const regionName = (r: { name: string }) => (/^(South|Central|North Central|North)$/.test(r.name) ? `${r.name} Island` : r.name);

/** Every region of the province in one list, each with its towns: how guides and itineraries are grouped. */
export const TOWN_GROUPS: { id: string; name: string; towns: string[] }[] = [
  ...REGIONS.map((r) => ({ id: r.id, name: regionName(r), towns: r.list.filter((e): e is string => typeof e === "string") })).filter((r) => r.towns.length),
  { id: "vancouver", name: "Vancouver", towns: ["vancouver"] },
  { id: "whistler", name: "Whistler and Squamish", towns: ["whistler", "squamish"] },
  { id: "okanagan", name: "Okanagan", towns: ["okanagan"] },
  { id: "kootenay-rockies", name: "Kootenay Rockies", towns: ["nelson"] },
];
