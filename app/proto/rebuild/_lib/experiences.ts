/* Experiences for the province and Vancouver Island (Hermelie, 2026-12-04, D-32): one page per activity, from
   the team's docs in _data/experiences/. The tiles follow her two designs, in her order. An activity she lists
   without a doc keeps its tile and gets a page that says the guide is being written. Server only. */
import fs from "node:fs";
import path from "node:path";
import type { Photo } from "@arctrips/ui/lib/types";
import { cloudinary, local } from "./content";

export type Block = { type: "paragraph"; text: string } | { type: "list"; items: string[] } | { type: "heading"; level: 2 | 3; text: string };

export type ExperienceTab = "overview" | "where" | "when" | "expect" | "tips";

export type Experience = {
  id: string;
  scope: "bc" | "vancouver-island";
  name: string;
  title: string;
  dek: string;
  source: string;
  glance: { term: string; value: string }[];
  places: { name: string; text: string; town: string | null }[];
  seasons: { name: string; text: string }[];
  sections: { tab: ExperienceTab; heading: string; blocks: Block[] }[];
  animals?: { group: string; items: { name: string; text: string }[] }[];
  faqs: { question: string; answer: string }[];
};

export type Tile = { id: string; name: string; photo: Photo; experience?: Experience };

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

/* Her tile names and order: nine on the province page, twelve on the island page. */
const TILES: Record<Experience["scope"], [string, string][]> = {
  bc: [
    ["whale-watching", "Whale Watching"],
    ["fishing", "Fishing"],
    ["mountain-biking", "Mountain Biking"],
    ["hiking", "Hiking"],
    ["kayaking", "Kayaking"],
    ["surfing", "Surfing"],
    ["wine-tasting", "Wine Tasting"],
    ["skiing", "Skiing"],
    ["wildlife-watching", "Wildlife Watching"],
  ],
  "vancouver-island": [
    ["whale-watching", "Whale Watching"],
    ["fishing", "Fishing"],
    ["hiking", "Hiking"],
    ["mountain-biking", "Mountain Biking"],
    ["surfing", "Surfing"],
    ["kayaking", "Kayaking"],
    ["wildlife-watching", "Wildlife Watching"],
    ["wine-tasting", "Wine Tasting"],
    ["storm-watching", "Storm Watching"],
    ["garden-visits", "Garden Visits"],
    ["skiing", "Skiing"],
    ["birdwatching", "Birdwatching"],
  ],
};

let cache: Map<string, Experience> | null = null;
function loaded(): Map<string, Experience> {
  if (!cache) {
    const dir = path.join(process.cwd(), "app/proto/rebuild/_data/experiences");
    cache = new Map(
      fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".json"))
        .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Experience)
        .map((e) => [`${e.scope}/${e.id}`, e] as const),
    );
  }
  return cache;
}

export const SCOPE_NAME: Record<Experience["scope"], string> = { bc: "British Columbia", "vancouver-island": "Vancouver Island" };

export function tiles(scope: Experience["scope"]): Tile[] {
  return TILES[scope].map(([id, name]) => ({ id, name, photo: (scope === "vancouver-island" ? ISLAND_PHOTO[id] : undefined) ?? PHOTO[id], experience: loaded().get(`${scope}/${id}`) }));
}

export const scopes = Object.keys(TILES) as Experience["scope"][];
