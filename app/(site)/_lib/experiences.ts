/* Experiences for the province and Vancouver Island: one page per activity, from Herm's articles in content/articles.
   Order and names are Herm's (notes of 2026-12-16). Server only. */
import type { Photo } from "../../../ds/cx";
import type { OpeningTile } from "../../../ds/explore/Opening";
import { MONTHS } from "../../../ds/explore/span";
import { cloudinary, experienceArticle, local } from "./content";
import type { Article } from "./model";
import { route } from "./urls";

export type Scope = "bc" | "vancouver-island";
export type Tile = { id: string; name: string; when: string; line: string; photo: Photo; article?: Article };

/* When to go, as the articles give it; shown on the cards. */
const WHEN: Record<Scope, Record<string, string>> = {
  bc: { "whale-watching": "April to October", fishing: "June to September", "wildlife-watching": "All year", hiking: "May to October", surfing: "All year", kayaking: "May to September", "mountain-biking": "May to October", "wine-tasting": "May to October", skiing: "December to March" },
  "vancouver-island": { "whale-watching": "March to October", fishing: "May to September", "wildlife-watching": "All year", hiking: "April to October", surfing: "All year", kayaking: "May to September", "mountain-biking": "April to October", "wine-tasting": "May to October", "storm-watching": "November to March", "garden-visits": "April to September", skiing: "December to March", birdwatching: "April and May" },
};

/* One line a card. */
const LINE: Record<string, string> = {
  "whale-watching": "Orcas, humpbacks and gray whales, from boats and from shore.",
  fishing: "Salmon, halibut and lingcod from working harbors.",
  "wildlife-watching": "Bears, sea otters, sea lions and eagles.",
  hiking: "Rainforest boardwalks, coast trails and mountain views.",
  surfing: "Waves all year, with lessons for a first try.",
  kayaking: "Sheltered inlets, island chains and whale waters.",
  "mountain-biking": "Forest singletrack, flow trails and bike parks.",
  "storm-watching": "Winter swells on the open Pacific.",
  birdwatching: "Seabirds, shorebirds, herons and eagles.",
  "wine-tasting": "Vineyards and tasting rooms with a view.",
  "garden-visits": "The Butchart Gardens and quieter ones nearby.",
  skiing: "Downhill runs, snowshoeing and Nordic trails.",
};

const PHOTO: Record<string, Photo> = {
  "whale-watching": cloudinary("guides/tofino/whale-watching/_category-1", "A whale surfacing off the coast near Tofino", 900, 1200),
  fishing: local("/prototype/media/campbell-river/image1.jpg", "Fishing boats on the water with mountains behind"),
  "mountain-biking": local("/prototype/media/nelson/image8.jpg", "Two young riders on a forest trail beside a mossy log"),
  hiking: cloudinary("guides/tofino/hiking/_category-1", "A rainforest trail near Tofino", 900, 1200),
  kayaking: cloudinary("guides/tofino/kayaking/_category-1", "Kayakers on calm water in Clayoquot Sound", 900, 1200),
  surfing: cloudinary("guides/tofino/surfing/_category-1", "Surfers on a Tofino beach", 900, 1200),
  "wine-tasting": local("/prototype/media/okanagan/image5.jpg", "Vineyard rows below rocky hills with a lake beyond"),
  skiing: local("/prototype/media/whistler/image26.jpg", "A skier in powder beside snow-covered trees"),
  "wildlife-watching": cloudinary("guides/ucluelet/whale-watching/barkley-sound-1", "Wildlife on the rocks of Barkley Sound", 900, 1200),
  "storm-watching": cloudinary("guides/tofino/storm-watching/_category-3", "Winter waves breaking on the rocks near Tofino", 900, 1200),
  "garden-visits": local("/prototype/media/sidney/image6.jpg", "The Sunken Garden at The Butchart Gardens with winding paths and flower beds"),
  birdwatching: local("/prototype/media/sidney/image11.jpg", "A great blue heron wading in shallow water"),
};
const ISLAND_PHOTO: Record<string, Photo> = {
  "wine-tasting": local("/prototype/media/okanagan/image7.jpg", "Dark grapes ripening on the vine in a vineyard"),
  skiing: local("/prototype/media/mount-washington/image1.jpg", "A chairlift climbing a snow-covered ridge with frosted trees under a blue sky"),
};

const TILES: Record<Scope, [string, string][]> = {
  bc: [
    ["whale-watching", "Whale Watching"],
    ["fishing", "Fishing"],
    ["wildlife-watching", "Wildlife Watching"],
    ["hiking", "Hiking"],
    ["surfing", "Surfing"],
    ["kayaking", "Kayaking"],
    ["mountain-biking", "Mountain Biking"],
    ["wine-tasting", "Wine Tasting"],
    ["skiing", "Skiing"],
  ],
  "vancouver-island": [
    ["whale-watching", "Whale Watching"],
    ["fishing", "Fishing"],
    ["wildlife-watching", "Wildlife Watching"],
    ["hiking", "Hiking"],
    ["surfing", "Surfing"],
    ["kayaking", "Kayaking"],
    ["mountain-biking", "Mountain Biking"],
    ["storm-watching", "Storm Watching"],
    ["birdwatching", "Birdwatching"],
    ["wine-tasting", "Wine Tasting"],
    ["garden-visits", "Garden Visits"],
    ["skiing", "Skiing"],
  ],
};

export const SCOPE_NAME: Record<Scope, string> = { bc: "British Columbia", "vancouver-island": "Vancouver Island" };
export const scopes = Object.keys(TILES) as Scope[];

export function tiles(scope: Scope): Tile[] {
  return TILES[scope].map(([id, name]) => ({ id, name, when: WHEN[scope][id], line: LINE[id], photo: (scope === "vancouver-island" ? ISLAND_PHOTO[id] : undefined) ?? PHOTO[id], article: experienceArticle(scope, id) }));
}

/** "May to October" as month numbers. */
const FULL = MONTHS.map((m) => m.toLowerCase());
const monthsOf = (when: string) => {
  const [a, b] = when.toLowerCase().split(/ to | and /).map((m) => FULL.indexOf(m) + 1);
  if (!a) return MONTHS.map((_, i) => i + 1);
  const out = [a];
  while (b && out[out.length - 1] !== b) out.push((out[out.length - 1] % 12) + 1);
  return out;
};

/** The month opening of the province and the island: what is best then, each opening its own page. */
export const openingTiles = (scope: Scope): OpeningTile[] => tiles(scope).map((t) => ({ id: t.id, name: t.name, best: monthsOf(t.when), good: [], photo: { src: t.photo.src, alt: t.photo.alt }, href: route.experience(scope, t.id) }));
