/* Prototype fixtures: today's content/ files reshaped into the rebuild's records
   (docs/rebuild.md section 2). In the rebuild this module is replaced by Supabase queries
   with the same return types; nothing else changes. Server only. */
import fs from "node:fs";
import path from "node:path";
import type { Photo } from "@arctrips/ui/lib/types";
import { TAB_TO_ACTIVITY, TOWN_TAB_OVERRIDES } from "./catalog";
import type {
  Article,
  CrowdLevel,
  Destination,
  Faq,
  Itinerary,
  ItineraryDay,
  ItineraryItem,
  ItineraryPace,
  Place,
  Town,
  TownActivity,
} from "./model";

const ROOT = process.cwd();
const BASE = process.env.PROTO_BASE_PATH ?? "";

const EM = String.fromCharCode(0x2014);
const EN = String.fromCharCode(0x2013);

/** Em dashes become a comma (a colon in headings); numeric en dash ranges become "to". Mirrors scripts/itineraries/build.py clean(). */
export function clean(text: string, heading = false): string {
  return text
    .replace(/\*\*/g, "")
    .replace(new RegExp(`\\s*${EM}\\s*`, "g"), heading ? ": " : ", ")
    .replace(new RegExp(`(\\d)\\s*${EN}\\s*(\\d)`, "g"), "$1 to $2")
    .replace(new RegExp(`\\s+${EN}\\s+`, "g"), heading ? ": " : ", ")
    .replace(new RegExp(EN, "g"), "-")
    .replace(/\s+/g, " ")
    .trim();
}

export function cloudinary(id: string, alt: string, w = 1600, h = 1067): Photo {
  return { src: `https://res.cloudinary.com/du9doarye/image/upload/f_auto,q_auto,c_fill,w_${w},h_${h}/${id}`, alt, width: w, height: h };
}

export function local(src: string, alt: string): Photo {
  return { src: `${BASE}${src}`, alt, width: 1600, height: 1200 };
}

function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")) as T;
}

/* ── Destinations ─────────────────────────────────────────────────────────── */

const PROVINCE: Destination = {
  id: "bc",
  kind: "province",
  slug: "bc",
  name: "British Columbia",
  hero: cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino"),
  standfirst:
    "Surf coast and rainforest on Vancouver Island, a city between the mountains and the sea, the Sea to Sky road to Squamish and Whistler, and the lakes and trails of the Kootenays and the Okanagan.",
  why: {
    heading: "The mainland, the island and the road between",
    paras: ["Choose a region, then a town. Each town page has what to do, when to go and where to stay."],
    facts: [
      { term: "Ferries to Vancouver Island", value: "From Tsawwassen to Swartz Bay near Victoria or Duke Point in Nanaimo, and from Horseshoe Bay to Departure Bay in Nanaimo." },
      { term: "Driving routes", value: "The Sea to Sky Highway runs from Vancouver to Squamish and on to Whistler, about two to two and a half hours. On the island, Highway 4 crosses from near Parksville to Tofino and Ucluelet." },
      { term: "Flying in", value: "Vancouver is the main gateway. On the island, Victoria International Airport sits in North Saanich near Sidney, and floatplanes land in Victoria's Inner Harbour." },
    ],
  },
  nearby: [],
  order: 0,
};

const REGIONS: Destination[] = [
  {
    id: "vancouver-island",
    kind: "region",
    slug: "vancouver-island",
    name: "Vancouver Island",
    parent: "bc",
    inBreadcrumb: true,
    hero: cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"),
    standfirst: "The open Pacific on the west coast, the Salish Sea on the east, and one highway that links the towns in the order you travel them.",
    summary: "Surf, rainforest and whales on the west coast; gardens, harbors and wine on the south and east.",
    nearby: [],
    order: 1,
  },
  {
    id: "mainland",
    kind: "region",
    slug: "mainland",
    name: "The Mainland",
    parent: "bc",
    inBreadcrumb: false,
    hero: local("/prototype/media/whistler/image1.jpg", "Whistler village below the mountains"),
    standfirst: "Vancouver, the Sea to Sky Highway to Squamish and Whistler, Nelson above Kootenay Lake, and the lakes and wine country of the Okanagan.",
    summary: "A city, the Sea to Sky road, mountain towns and wine country.",
    nearby: [],
    order: 2,
  },
  {
    id: "kootenay-rockies",
    kind: "region",
    slug: "kootenay-rockies",
    name: "Kootenay Rockies",
    parent: "bc",
    inBreadcrumb: true,
    hero: local("/prototype/media/nelson/image7.jpg", "Riders resting on a lookout above Nelson and the West Arm of Kootenay Lake"),
    standfirst: "Mountain towns, natural hot springs, beautiful lakes and outdoor adventures.",
    summary: "Mountain towns, natural hot springs, beautiful lakes and outdoor adventures.",
    nearby: [],
    order: 3,
  },
];

/* Towns whose region is not the island or the mainland default (D-32). */
const TOWN_REGION: Record<string, string> = { nelson: "kootenay-rockies" };

/* Town order and card lines from the live region page (D-25, D-26). Counts removed (D-20). */
const TOWN_ORDER: Record<string, string> = {
  tofino: "Long Beach, Chesterman Beach, Cox Bay, the Tonquin Trail and storm season from November.",
  ucluelet: "The Wild Pacific Trail, the Lighthouse Loop, Big Beach and the spring whale migration.",
  victoria: "The BC Parliament Buildings, the Inner Harbour, the Royal BC Museum, Dallas Road, Esquimalt Lagoon.",
  sooke: "Sooke Potholes, East Sooke Regional Park, Whiffin Spit, Sheringham Point Lighthouse.",
  parksville: "Rathtrevor Beach Provincial Park, Parksville Beach, and the whale and wildlife trips out of the bay.",
  nanaimo: "Saysutshun, the Harbourfront Walkway, whale and marine tours, and the fishing off Departure Bay.",
  nanoose: "Moorecroft Regional Park, Notch Hill, Fairwinds Marina, Beachcomber Regional Park.",
  sidney: "Sidney Spit in the Gulf Islands National Park Reserve, the Butchart Gardens, and the Saanich Peninsula.",
  chemainus: "The murals, the Chemainus Theatre Festival, the galleries, and the harbor views.",
  "campbell-river": "Discovery Passage, Tyee Spit, the Maritime Heritage Centre, cold water diving.",
  "shawnigan-lake": "The Kinsol Trestle, the lake itself, the Cowichan Valley Trail, West Shawnigan Lake Park.",
  "saanich-oak-bay": "Willows Beach, Cattle Point, McNeill Bay and Uplands Park.",
  "port-renfrew": "Botanical Beach, Sombrio Beach, Mystic Beach and China Beach.",
  "comox-valley": "Goose Spit Park, Seal Bay Nature Park, Nymph Falls Nature Park and Miracle Beach Provincial Park.",
  "mount-washington": "Frontside and the Eagle Express, the Outback, and the gladed runs of West Basin.",
  whistler: "Whistler Blackcomb, the Peak 2 Peak Gondola, the bike park and the lakes of the valley.",
  squamish: "The Stawamus Chief, the Sea to Sky Gondola, climbing, kiteboarding and the bike trails.",
  vancouver: "Stanley Park, Granville Island, the museums and the farmers markets.",
  nelson: "Kootenay Lake, the mountain bike trails above town and the fishing on the West Arm.",
  okanagan: "Lakes, orchards, rail trails and wine country from Kelowna to Osoyoos.",
};

type TownJson = {
  slug: string;
  name: string;
  region: "island" | "mainland";
  hero: { img: string; alt: string; standfirst: string };
  why: { h2: string; paras: string[]; facts: { k: string; v: string }[] };
  when: {
    h2: string;
    intro?: string;
    crowds: number[];
    crowdsNote?: string;
    rows: { name: string; best: number[]; shoulder?: number[]; note?: string }[];
    seasons: { h: string; p: string }[];
  };
  tabs: {
    id: string;
    label: string;
    intro?: string;
    places: { name: string; img?: string; alt?: string; text: string; note?: string }[];
    faqs?: { q: string; a: string }[];
  }[];
  planning: { q: string; a: string }[];
  nearby: string[];
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function faqs(list: { q: string; a: string }[] | undefined, prefix: string): Faq[] {
  return (list ?? []).map((f, i) => ({ id: `${prefix}-${i}`, question: clean(f.q, true), answer: clean(f.a) }));
}

function townFromJson(d: TownJson, order: number): Town {
  const overrides = TOWN_TAB_OVERRIDES[d.slug] ?? {};
  const byActivity = new Map<string, TownActivity>();
  for (const tab of d.tabs) {
    const activity = tab.id in overrides ? overrides[tab.id] : TAB_TO_ACTIVITY[tab.id];
    if (!activity) continue;
    const ta = byActivity.get(activity) ?? { town: d.slug, activity, intro: tab.intro ? clean(tab.intro) : undefined, places: [], faqs: [] };
    tab.places.forEach((p) => {
      const place: Place = {
        id: slugify(p.name),
        name: clean(p.name, true),
        town: d.slug,
        activity,
        photo: p.img ? local(p.img, p.alt ?? p.name) : undefined,
        text: clean(p.text),
        note: p.note ? clean(p.note) : undefined,
      };
      ta.places.push(place);
    });
    ta.faqs.push(...faqs(tab.faqs, `${d.slug}-${tab.id}`));
    byActivity.set(activity, ta);
  }
  return {
    id: d.slug,
    kind: "town",
    slug: d.slug,
    name: d.name,
    parent: TOWN_REGION[d.slug] ?? (d.region === "island" ? "vancouver-island" : "mainland"),
    hero: local(d.hero.img, d.hero.alt),
    standfirst: clean(d.hero.standfirst),
    summary: TOWN_ORDER[d.slug],
    why: { heading: clean(d.why.h2, true), paras: d.why.paras.map((p) => clean(p)), facts: d.why.facts.map((f) => ({ term: f.k, value: clean(f.v) })) },
    nearby: d.nearby,
    order,
    activities: [...byActivity.values()],
    seasons: {
      heading: clean(d.when.h2, true),
      intro: d.when.intro ? clean(d.when.intro) : undefined,
      crowds: d.when.crowds as CrowdLevel[],
      crowdsNote: d.when.crowdsNote ? clean(d.when.crowdsNote) : undefined,
      rows: d.when.rows.map((r) => ({ name: clean(r.name, true), best: r.best, shoulder: r.shoulder ?? [], note: r.note ? clean(r.note) : undefined })),
      periods: d.when.seasons.map((s) => ({ heading: clean(s.h, true), text: clean(s.p) })),
    },
    planning: faqs(d.planning, `${d.slug}-plan`),
  };
}

/* Tofino and Ucluelet are hand-built pages today with no data file: in the prototype they are
   towns with only a name, hero and why-go text, the "partial data" state (rebuild.md section 7). */
function partialTown(id: string, name: string, hero: Photo, standfirst: string, order: number, nearby: string[]): Town {
  return {
    id,
    kind: "town",
    slug: id,
    name,
    parent: "vancouver-island",
    hero,
    standfirst,
    summary: TOWN_ORDER[id],
    nearby,
    order,
    activities: [],
    planning: [],
  };
}

const ORDER = Object.keys(TOWN_ORDER);

function loadTowns(): Town[] {
  const dir = path.join(ROOT, "content/towns");
  const towns = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => readJson<TownJson>(`content/towns/${f}`))
    .map((d) => townFromJson(d, ORDER.indexOf(d.slug)));
  towns.push(
    partialTown(
      "tofino",
      "Tofino",
      cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino"),
      "Storm-swept beaches, old-growth rainforest, and the best surf on the Pacific coast.",
      ORDER.indexOf("tofino"),
      ["ucluelet"],
    ),
    partialTown(
      "ucluelet",
      "Ucluelet",
      cloudinary("guides/ucluelet/hiking/lighthouse-loop-1", "Amphitrite Point Lighthouse on the rocks above the surf, seen from the air"),
      "Tofino's quieter neighbor, wrapped by the Wild Pacific Trail.",
      ORDER.indexOf("ucluelet"),
      ["tofino"],
    ),
  );
  return towns.sort((a, b) => a.order - b.order);
}

const AREAS: Destination[] = [
  {
    id: "long-beach",
    kind: "area",
    slug: "long-beach",
    name: "Long Beach",
    parent: "tofino",
    hero: cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"),
    standfirst: "In Pacific Rim National Park Reserve between Tofino and Ucluelet: what the beach is like, when to come and what to know before you walk.",
    nearby: ["tofino", "ucluelet"],
    order: 0,
  },
];

/* Vancouver Island by region, as Hermelie's Vancouver Island page draws it (2026-12-04, D-32). Each lists the
   destinations she places in it, under her names; North has none yet. Cowichan Valley groups the two
   Cowichan towns that have pages (D-25). */
const sub = (id: string, name: string, summary: string, heroTown: string, members: [string, string][], order: number): Destination => ({
  id,
  kind: "subregion",
  slug: id,
  name,
  parent: "vancouver-island",
  summary,
  standfirst: summary,
  members: members.map(([m, label]) => ({ id: m, label })),
  nearby: [],
  order,
  heroTown,
});
const SUBREGIONS: Destination[] = [
  sub("north-vancouver-island", "North Vancouver Island", "Remote beaches, coastal wilderness and wildlife.", "campbell-river", [], 0),
  sub("north-central-vancouver-island", "North Central Vancouver Island", "Mountain trails, fishing and marine adventures.", "comox-valley", [["comox-valley", "Comox Valley"], ["mount-washington", "Mount Washington"], ["campbell-river", "Campbell River & Discovery Islands"]], 1),
  sub("central-vancouver-island", "Central Vancouver Island", "Sandy beaches, vineyards and countryside.", "parksville", [["cowichan-valley", "Cowichan Valley & Cowichan Lake"], ["parksville", "Parksville, Qualicum & Nanoose"]], 2),
  sub("west-coast", "West Coast", "Wild beaches, surfing and ancient rainforests.", "tofino", [["tofino", "Tofino"], ["ucluelet", "Ucluelet"], ["port-renfrew", "Port Renfrew"]], 3),
  sub("south-vancouver-island", "South Vancouver Island", "Historic cities, gardens and seaside communities.", "victoria", [["victoria", "Victoria"], ["saanich-oak-bay", "Saanich & Oak Bay"], ["sidney", "Sidney & North Saanich"], ["sooke", "Sooke & Southwest Coast"]], 4),
  sub("cowichan-valley", "Cowichan Valley", "Vineyards, local food and beautiful countryside.", "chemainus", [["shawnigan-lake", "Shawnigan Lake"], ["chemainus", "Chemainus"]], 5),
];

let cache: { towns: Town[]; all: Destination[]; byId: Map<string, Destination> } | null = null;

function tree() {
  if (!cache) {
    const towns = loadTowns();
    for (const r of SUBREGIONS) r.hero ??= towns.find((t) => t.id === r.heroTown)?.hero;
    const all: Destination[] = [PROVINCE, ...REGIONS, ...towns, ...AREAS, ...SUBREGIONS];
    cache = { towns, all, byId: new Map(all.map((d) => [d.id, d])) };
  }
  return cache;
}

export const getDestination = (id: string) => tree().byId.get(id);
export const allDestinations = () => tree().all;
export const getTown = (id: string) => tree().towns.find((t) => t.id === id);
export const allTowns = () => tree().towns;
export const regions = () => REGIONS;
export const province = () => PROVINCE;
export const townsIn = (regionId: string) => tree().towns.filter((t) => t.parent === regionId);
export const areasIn = (townId: string) => AREAS.filter((a) => a.parent === townId);
export const subregions = () => SUBREGIONS;

/** The chain from the province down to this destination. */
export function ancestry(id: string): Destination[] {
  const chain: Destination[] = [];
  let cur = getDestination(id);
  while (cur) {
    chain.unshift(cur);
    cur = cur.parent ? getDestination(cur.parent) : undefined;
  }
  return chain;
}

/* ── Articles ─────────────────────────────────────────────────────────────── */

type ArticleJson = {
  slug: string;
  title: string;
  dek: string;
  hero: { id: string; alt: string };
  blocks: ({ type: "heading"; level: 2 | 3; text: string } | { type: "paragraph"; text: string } | { type: "list"; items: string[] } | { type: "figure"; id: string; alt: string })[];
  faqs: { question: string; answer: string }[];
};

export type ArticleWithBody = Article & { json: ArticleJson };

type GuideJson = ArticleJson & { location: string; kind: string; source: string };

/* A photo for each imported guide: Hermelie's own images sit in Drive, so these come from the site's library (D-32). */
const GUIDE_HERO: Record<string, Photo> = {
  "best-places-to-visit-in-bc-in-spring": local("/prototype/media/victoria/image36.jpg", "A cherry tree in blossom beside a duck pond in Beacon Hill Park"),
  "best-places-to-visit-in-bc-in-summer": local("/prototype/media/whistler/image32.jpg", "A glassy turquoise lake with snowy peaks behind"),
  "best-places-to-visit-in-bc-in-fall": local("/prototype/media/comox-valley/image3.jpg", "Brooklyn Creek flowing beneath maples in autumn colors in Mack Laing Nature Park"),
  "best-places-to-visit-in-bc-in-winter": local("/prototype/media/whistler/image26.jpg", "A skier in powder beside snow-covered trees"),
  "best-places-to-visit-in-british-columbia": cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino"),
  "top-20-ski-mountains-in-bc": local("/prototype/media/mount-washington/image1.jpg", "A chairlift climbing a snow-covered ridge with frosted trees under a blue sky"),
  "visiting-bc-without-a-car": local("/prototype/media/victoria/image61.jpg", "A floatplane taking off from Victoria's harbor"),
  "best-time-to-visit-vancouver-island": local("/prototype/media/victoria/image47.jpg", "The Inner Harbour in Victoria with flower baskets, floating docks and the British Columbia Parliament Buildings"),
  "where-to-stay-on-vancouver-island": local("/prototype/media/parksville/image11.jpg", "Wide sandy tidal flats at low tide stretching toward the mainland mountains"),
  "vancouver-island-in-spring": local("/prototype/media/victoria/image36.jpg", "A cherry tree in blossom beside a duck pond in Beacon Hill Park"),
  "vancouver-island-in-summer": cloudinary("guides/tofino/surfing/_category-1", "Surfers on a Tofino beach in summer"),
  "vancouver-island-in-fall": local("/prototype/media/comox-valley/image3.jpg", "Brooklyn Creek flowing beneath maples in autumn colors in Mack Laing Nature Park"),
  "vancouver-island-in-winter": cloudinary("guides/tofino/storm-watching/_category-3", "Winter waves breaking on the rocks near Tofino"),
  "vancouver-to-vancouver-island-how-to-get-there": local("/prototype/media/victoria/image61.jpg", "A floatplane taking off from Victoria's harbor"),
  "how-to-get-around-vancouver-island": cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino"),
  "best-beaches-on-vancouver-island": cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"),
  "storm-watching-on-vancouver-island": cloudinary("guides/tofino/storm-watching/_category-3", "Winter waves breaking on the rocks near Tofino"),
  "best-places-for-whale-watching-on-vancouver-island": cloudinary("guides/tofino/whale-watching/_category-1", "A whale surfacing off the coast near Tofino"),
};

let articles: ArticleWithBody[] | null = null;
export function allArticles(): ArticleWithBody[] {
  if (!articles) {
    const j = readJson<ArticleJson>("app/proto/rebuild/_data/whales-in-ucluelet.json");
    articles = [
      {
        slug: j.slug,
        title: j.title,
        location: "ucluelet",
        section: "whale-watching",
        activity: "whale-watching",
        dek: j.dek,
        hero: cloudinary(j.hero.id, j.hero.alt),
        publishedAt: "2026-03-02",
        readingMinutes: 9,
        json: j,
      },
    ];
    const dir = path.join(ROOT, "app/proto/rebuild/_data/guides");
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
      const g = readJson<GuideJson>(`app/proto/rebuild/_data/guides/${f}`);
      const words = g.blocks.reduce((n, b) => n + ("text" in b ? b.text.split(" ").length : "items" in b ? b.items.join(" ").split(" ").length : 0), 0);
      articles.push({
        slug: g.slug,
        title: clean(g.title, true),
        location: g.location,
        section: "travel-guides",
        kind: g.kind,
        dek: clean(g.dek),
        hero: GUIDE_HERO[g.slug] ?? PROVINCE.hero!,
        publishedAt: "2026-12-04",
        readingMinutes: Math.max(1, Math.round(words / 230)),
        json: g,
      });
    }
  }
  return articles;
}
export const guidesFor = (location: string) => allArticles().filter((a) => a.section === "travel-guides" && a.location === location);
export const getGuide = (slug: string) => allArticles().find((a) => a.slug === slug);

/* ── Itineraries ──────────────────────────────────────────────────────────── */

type PacedJson = {
  title: string;
  pace: "relaxed" | "fast";
  name: string;
  slug: string;
  meta: string;
  intro: string[];
  overview: Record<string, string>;
  days: {
    heading: string;
    overnight?: string;
    slots: { slot: string; items: ({ type: "stop"; name: string; text: string[]; allow?: string; notes?: (string | string[])[] } | { type: "travel"; text: string } | { type: "meal"; label: string; text: string })[] }[];
  }[];
  alts?: { name: string; text: string[]; allow?: string }[];
  tips: string[];
  faqs: { q: string; a: string[] }[];
};

const THEME_BY_SLUG: Record<string, string> = {
  fishing: "Fishing",
  wildlife: "Wildlife",
  "hiking-trip": "Hiking",
  "food-and-seafood": "Food",
  "wine-country-getaway": "Wine",
  "ski-holiday": "Skiing",
  "mountain-biking-trip": "Mountain biking",
  "family-road-trip": "Family",
  romantic: "Couples",
  "outdoor-adventure": "Outdoor adventure",
};
export const INTEREST_ORDER = Object.values(THEME_BY_SLUG);

const OVERVIEW_LABEL: Record<string, string> = { duration: "Length", best_time: "Best time", pace: "Pace", base: "Base", transport: "Getting around" };
const PACE_META = /\s*(Take your time with fewer stops|Cover more sights with shorter stops)\.\s*$/;
const PACE_NAME = new RegExp(`\\s*[${EN}${EM}-]\\s*(Relaxed|Fast-paced)\\s*$`, "i");
const NUMBER_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

function paceFrom(r: PacedJson): ItineraryPace {
  const days: ItineraryDay[] = r.days.map((d) => ({
    heading: clean(d.heading, true),
    overnight: d.overnight ? clean(d.overnight) : undefined,
    slots: d.slots.map((s) => ({
      slot: s.slot,
      items: s.items.map((it): ItineraryItem => {
        if (it.type === "stop") return { type: "stop", name: clean(it.name, true), text: it.text.map((t) => clean(t)), allow: it.allow ? clean(it.allow) : undefined, notes: (it.notes ?? []).map((n) => (Array.isArray(n) ? { label: clean(n[0], true), text: clean(n.slice(1).join(" ")) } : { text: clean(n) })) };
        if (it.type === "travel") return { type: "travel", text: clean(it.text, true) };
        return { type: "meal", label: it.label, text: clean(it.text) };
      }),
    })),
  }));
  return {
    pace: r.pace,
    name: clean(r.name.replace(PACE_NAME, ""), true),
    meta: clean(r.meta.replace(PACE_META, "")),
    intro: r.intro.map((p) => clean(p)),
    overview: Object.entries(r.overview).filter(([, v]) => v).map(([k, v]) => ({ term: OVERVIEW_LABEL[k] ?? k, value: clean(v) })),
    days,
    alts: (r.alts ?? []).map((a) => ({ name: clean(a.name, true), text: clean(a.text.join(" ")), allow: a.allow ? clean(a.allow) : undefined })),
    tips: r.tips.map((t) => clean(t)),
    faqs: r.faqs.map((f, i) => ({ id: `${r.slug}-faq-${i}`, question: clean(f.q, true), answer: clean(f.a.join(" ")) })),
  };
}

let itineraries: Itinerary[] | null = null;
export function allItineraries(): Itinerary[] {
  if (!itineraries) {
    const rows = [...readJson<PacedJson[]>("content/itineraries/itineraries-paced.json"), ...readJson<PacedJson[]>("content/itineraries/hermelie.json")];
    const alts = readJson<Record<string, string>>("content/itineraries/heroes.json");
    const heroes = new Set(fs.readdirSync(path.join(ROOT, "public/prototype/media/itineraries")).map((f) => f.replace(/\.jpg$/, "")));
    const townNames = allTowns().map((t) => [t.id, t.name] as const);
    const bySlug = new Map<string, Partial<Record<"relaxed" | "fast", PacedJson>>>();
    for (const r of rows) {
      const base = r.slug.replace(/-(relaxed|fast-paced)$/, "");
      bySlug.set(base, { ...bySlug.get(base), [r.pace]: r });
    }
    itineraries = [...bySlug.entries()].map(([slug, v]) => {
      const r = v.relaxed!;
      const title = clean(r.title, true);
      const m = /(\d+) days?/.exec(r.overview.duration ?? "") ?? /(\d+)-day/i.exec(title);
      const w = /^(one|two|three|four|five|six|seven|eight|nine|ten) days?/i.exec(title);
      const days = m ? Number(m[1]) : w ? NUMBER_WORDS[w[1].toLowerCase()] : /weekend/i.test(title) ? 3 : /two weeks/i.test(title) ? 14 : r.days.length;
      const bare = title.replace(/Vancouver Island/g, "");
      const towns = townNames.filter(([, n]) => bare.includes(n) || bare.includes(n.split(" ")[0])).map(([id]) => id);
      const interest = Object.entries(THEME_BY_SLUG).find(([frag]) => slug.includes(frag))?.[1];
      const fallbackTown = getTown(towns[0] ?? "victoria")!;
      const hero = heroes.has(slug) ? local(`/prototype/media/itineraries/${slug}.jpg`, alts[slug] ?? title) : fallbackTown.hero!;
      return { slug, title, days, interest, towns, hero, paces: { relaxed: paceFrom(r), fast: v.fast ? paceFrom(v.fast) : undefined } };
    });
    const have = new Set(itineraries.map((i) => i.slug));
    const single = (slug: string, title: string, days: number, meta: string, intro: string[], plan: ItineraryDay[], tips: string[], faqList: Faq[], extra: Itinerary["towns"] = []): Itinerary => {
      const bare = title.replace(/Vancouver Island/g, "");
      const towns = [...new Set([...townNames.filter(([, n]) => bare.includes(n)).map(([id]) => id), ...extra])];
      const interest = Object.entries(THEME_BY_SLUG).find(([frag]) => slug.includes(frag))?.[1];
      const hero = heroes.has(slug) ? local(`/prototype/media/itineraries/${slug}.jpg`, alts[slug] ?? title) : getTown(towns[0] ?? "victoria")!.hero!;
      const pace: ItineraryPace = { pace: "relaxed", name: meta, meta, intro, overview: [{ term: "Length", value: `${days} ${days === 1 ? "day" : "days"}` }], days: plan, alts: [], tips, faqs: faqList };
      return { slug, title, days, interest, towns, hero, paces: { relaxed: pace } };
    };
    type DocJson = { title: string; slug: string; meta: string; intro: string[]; days: { heading: string; paras: string[] }[]; tips: string[]; faqs: { q: string; a: string | string[] }[] };
    for (const d of readJson<DocJson[]>("content/itineraries/itineraries.json")) {
      if (have.has(d.slug)) continue;
      const plan: ItineraryDay[] = d.days.map((x) => ({ heading: clean(x.heading, true), slots: [{ slot: "", items: x.paras.map((t) => ({ type: "stop" as const, name: "", text: [clean(t)], notes: [] })) }] }));
      const n = Number(/^(\d+)-day/i.exec(d.slug)?.[1] ?? d.days.length);
      const faqList = d.faqs.map((f, i) => ({ id: `${d.slug}-faq-${i}`, question: clean(f.q, true), answer: clean(Array.isArray(f.a) ? f.a.join(" ") : f.a) }));
      itineraries.push(single(d.slug, clean(d.title, true), n, clean(d.meta), d.intro.map((t) => clean(t)), plan, d.tips.map((t) => clean(t)), faqList));
      have.add(d.slug);
    }
    type TripsJson = { groups: { towns: string[]; trips: { id: string; days: number; title: string; summary: string; season?: string; plan: { title: string; stops: { name: string; what: string }[] }[] }[] }[] };
    for (const g of readJson<TripsJson>("content/itineraries/town-trips.json").groups) {
      for (const t of g.trips) {
        const slug = slugify(t.title);
        if (have.has(slug)) continue;
        const plan: ItineraryDay[] = t.plan.map((x) => ({ heading: clean(x.title, true), slots: [{ slot: "", items: x.stops.map((st) => ({ type: "stop" as const, name: clean(st.name, true), text: [clean(st.what)], notes: [] })) }] }));
        const title = clean(t.title, true).replace(/^./, (c) => c.toUpperCase());
        itineraries.push(single(slug, title.replace(/\b(west coast)\b/, "West Coast"), t.days, clean(t.summary), t.season ? [clean(t.season)] : [], plan, [], [], g.towns));
        have.add(slug);
      }
    }
    itineraries.sort((a, b) => a.days - b.days || a.title.localeCompare(b.title));
  }
  return itineraries;
}

export const getItinerary = (slug: string) => allItineraries().find((i) => i.slug === slug);
export const itinerariesFor = (townId: string) => allItineraries().filter((i) => i.towns.includes(townId));
