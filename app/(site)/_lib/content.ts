/* Loads the records: towns, regions, articles and itineraries, from the JSON in content/. Server only. */
import fs from "node:fs";
import path from "node:path";
import type { ArticleBlock } from "../../../ds/components/Article";
import type { Photo } from "../../../ds/cx";
import type { LL } from "../../../ds/explore/map";
import { EAT_TAB, SEASON_ROW, TAB_TO_ACTIVITY, TOWN_TAB_OVERRIDES, activityById } from "./catalog";
import { readable, tagOf } from "./readable";
import { route } from "./urls";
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
    .replace(/(\d+) min-(\d+) min/g, "$1 to $2 min")
    .replace(/\s+/g, " ")
    .trim();
}

export function cloudinary(id: string, alt: string, w = 1600, h = 1067): Photo {
  return { src: `https://res.cloudinary.com/du9doarye/image/upload/f_auto,q_auto,c_fill,w_${w},h_${h}/${id}`, alt, width: w, height: h };
}

export function local(src: string, alt: string): Photo {
  return { src: src.startsWith("https://") ? src : `${BASE}${src}`, alt, width: 1600, height: 1200 };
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
    hero: cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino"),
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
    hero: local("/prototype/media/whistler/image1.jpg", "A snowy covered walkway between evergreens in Whistler"),
    standfirst: "Vancouver, the Sea to Sky Highway to Squamish and Whistler, and the lakes and wine country of the Okanagan.",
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

/* Town order (the west coast, then up the island from Victoria; the mainland from Vancouver) and card lines from the live region page (D-25, D-26). Counts removed (D-20). */
const TOWN_ORDER: Record<string, string> = {
  tofino: "Long Beach, Chesterman Beach, Cox Bay, the Tonquin Trail and storm season from November.",
  ucluelet: "The Wild Pacific Trail, the Lighthouse Loop, Big Beach and the spring whale migration.",
  victoria: "The BC Parliament Buildings, the Inner Harbour, the Royal BC Museum, Dallas Road, Esquimalt Lagoon.",
  "saanich-oak-bay": "Willows Beach, Cattle Point, McNeill Bay and Uplands Park.",
  sidney: "Sidney Spit in the Gulf Islands National Park Reserve, the Butchart Gardens, and the Saanich Peninsula.",
  sooke: "Sooke Potholes, East Sooke Regional Park, Whiffin Spit, Sheringham Point Lighthouse.",
  "port-renfrew": "Botanical Beach, Sombrio Beach, Mystic Beach and China Beach.",
  "shawnigan-lake": "The Kinsol Trestle, the lake itself, the Cowichan Valley Trail, West Shawnigan Lake Park.",
  chemainus: "The murals, the Chemainus Theatre Festival, the galleries, and the harbor views.",
  nanaimo: "Saysutshun, the Harbourfront Walkway, whale and marine tours, and the fishing off Departure Bay.",
  nanoose: "Moorecroft Regional Park, Notch Hill, Fairwinds Marina, Beachcomber Regional Park.",
  parksville: "Rathtrevor Beach Provincial Park, Parksville Beach, and the whale and wildlife trips out of the bay.",
  "comox-valley": "Goose Spit Park, Seal Bay Nature Park, Nymph Falls Nature Park and Miracle Beach Provincial Park.",
  "mount-washington": "Frontside and the Eagle Express, the Outback, and the gladed runs of West Basin.",
  "campbell-river": "Discovery Passage, Tyee Spit, the Maritime Heritage Centre, cold water diving.",
  "telegraph-cove": "The boardwalk village, orcas in Johnstone Strait and grizzly tours by boat.",
  "port-mcneill": "The gateway to Alert Bay and Malcolm Island, with fishing, whales and grizzly tours.",
  "port-hardy": "The end of the island highway: Storey's Beach, Cape Scott and the ferry north.",
  vancouver: "Stanley Park, Granville Island, the museums and the farmers markets.",
  squamish: "The Stawamus Chief, the Sea to Sky Gondola, climbing, kiteboarding and the bike trails.",
  whistler: "Whistler Blackcomb, the Peak 2 Peak Gondola, the bike park and the lakes of the valley.",
  okanagan: "Lakes, orchards, rail trails and wine country from Kelowna to Osoyoos.",
  nelson: "Kootenay Lake, the mountain bike trails above town and the fishing on the West Arm.",
};

type PlaceJson = { name: string; img?: string | null; alt?: string | null; tag?: string; text?: string; note?: string | null; blocks?: BlockJson[] };
type TabJson = { id: string; hero?: { img: string; alt: string }; label: string; name?: string; intro?: string; places?: PlaceJson[]; groups?: { title: string; intro?: BlockJson[]; places: PlaceJson[] }[]; sections?: BlockJson[]; faqs?: { q: string; a: string }[] };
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
  cards?: { name: string; months: string; text: string }[];
  photos?: { img: string; alt: string }[];
  photoOf?: Record<string, { img: string; alt: string }>;
  pairs?: Record<string, { img: string; alt: string }[]>;
  getting?: { text: string; ways: { icon: string; term: string; value: string }[]; guide?: string };
  go?: { lede: string; reasons: { title: string; text: string; img?: string; alt?: string; of?: string }[] };
  bestFor?: Record<string, string>;
  /** Names of places with a photograph, places given in full, or how many to take from the activities in turn. */
  best?: number | (string | { name: string; img: string; alt: string; activity?: string; guide?: string })[];
  tabs: TabJson[];
  planning: { q: string; a: string }[];
  faqs?: { q: string; a: string }[];
  nearby: string[];
};

/** A block as the records store it: a figure is flat, and a place's own prose may still be one paragraph. */
type BlockJson = Exclude<ArticleBlock, { type: "figure" }> | { type: "figure"; src: string; w: number; h: number; alt: string } | { type: "text"; text: string; note?: string | null };

/** A card that leads to another article names its record; the address is worked out here. */
type CardJson = Extract<ArticleBlock, { type: "cards" }>["items"][number] & { to?: { kind: "guide" | "experience"; location: string; id: string } };

const inSite = (src: string) => (src.startsWith("https://") ? src : `${BASE}${src}`);
function blocksFrom(list: BlockJson[]): ArticleBlock[] {
  return list.flatMap((b): ArticleBlock[] => {
    if (b.type === "figure") return [{ type: "figure", photo: { src: inSite(b.src), alt: b.alt, width: b.w, height: b.h } }];
    if (b.type === "text") return readable(clean(b.text), b.note ? clean(b.note) : undefined);
    if (b.type === "cards") return [{ ...b, items: b.items.map(({ to, ...i }: CardJson) => ({ ...i, href: to ? (to.kind === "guide" ? route.article({ section: "travel-guides", location: to.location, slug: to.id }) : route.experience(to.location, to.id)) : undefined, photo: i.photo ? { ...i.photo, src: inSite(i.photo.src) } : undefined })) }];
    return [b];
  });
}

const PLACES = () => (coords ??= readJson<Record<string, Record<string, LL>>>("content/places.json"));
let coords: Record<string, Record<string, LL>> | null = null;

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
  return (list ?? []).map((f, i) => ({ id: `${prefix}-${i}`, question: clean(f.q, true), answer: f.a.split("\n").map((l) => clean(l)).filter(Boolean).join("\n") }));
}

function activityFrom(d: TownJson, tabs: TabJson[], activity: string): TownActivity {
  const at = PLACES()[d.slug] ?? {};
  const place = (p: PlaceJson): Place => {
    const blocks = p.blocks ? blocksFrom(p.blocks) : readable(clean(p.text ?? ""), p.note ? clean(p.note) : undefined);
    return { id: slugify(p.name), name: clean(p.name, true), town: d.slug, activity, photo: p.img ? local(p.img, p.alt ?? p.name) : undefined, tag: p.tag ?? tagOf(blocks), blocks, at: at[p.name] };
  };
  const groups = tabs.flatMap((t) => t.groups?.map((g) => ({ title: g.title || undefined, intro: blocksFrom(g.intro ?? []), places: g.places.map(place) })) ?? [{ title: undefined, intro: [], places: (t.places ?? []).map(place) }]);
  /* Two tabs of one activity can name the same place: one card, and one anchor, each. */
  const seen = new Set<string>();
  for (const g of groups) g.places = g.places.filter((p) => !seen.has(p.id) && seen.add(p.id));
  const row = d.when.rows.find((r) => SEASON_ROW[activity]?.test(r.name));
  const first = tabs[0];
  return {
    town: d.slug,
    activity,
    name: first.name ?? activityById.get(activity)?.name ?? first.label,
    intro: first.intro ? clean(first.intro) : undefined,
    hero: first.hero ? local(first.hero.img, first.hero.alt) : undefined,
    groups: groups.filter((g) => g.places.length),
    places: groups.flatMap((g) => g.places),
    sections: tabs.flatMap((t) => blocksFrom(t.sections ?? [])),
    best: row?.best ?? [],
    note: row?.note ? clean(row.note) : undefined,
    good: row?.shoulder ?? [],
    faqs: tabs.flatMap((t) => faqs(t.faqs, `${d.slug}-${t.id}`)),
  };
}

const GLANCE: Record<string, string> = { "Where it is": "place", "Getting there": "route", "Known for": "star", "When to come": "calendar", Busiest: "people", Quietest: "calendar", Weather: "rain", "Nearest town": "place", "Best time to visit": "calendar", "Recommended stay": "clock", "Getting around": "car", "Best for": "people" };
const SEASONS: [string, string, number[]][] = [
  ["Spring", "March to May", [4, 5, 3]],
  ["Summer", "June to August", [7, 8, 6]],
  ["Fall", "September to November", [10, 9, 11]],
  ["Winter", "December to February", [1, 2, 12]],
];
export const activityPhotos = (ta: TownActivity) => [...ta.places.flatMap((p) => (p.photo ? [p.photo] : [])), ...ta.sections.flatMap((b) => (b.type === "figure" ? [b.photo] : []))];

function townFromJson(d: TownJson, order: number): Town {
  const overrides = TOWN_TAB_OVERRIDES[d.slug] ?? {};
  const byActivity = new Map<string, TabJson[]>();
  for (const tab of d.tabs) {
    if (tab.id === EAT_TAB[d.slug]) continue;
    const activity = tab.id in overrides ? overrides[tab.id] : tab.id in TAB_TO_ACTIVITY && !tab.groups ? TAB_TO_ACTIVITY[tab.id] : tab.id;
    if (activity) byActivity.set(activity, [...(byActivity.get(activity) ?? []), tab]);
  }
  const activities = [...byActivity].map(([id, tabs]) => activityFrom(d, tabs, id));
  const eat = d.tabs.find((t) => t.id === EAT_TAB[d.slug]);
  const photoOf = Object.fromEntries(Object.entries(d.photoOf ?? {}).map(([k, p]) => [k, local(p.img, p.alt)]));
  const photos = (d.photos ?? []).map((p) => local(p.img, p.alt));
  /* Each season's photograph is of something people come for then, so it is true of the place. The two an activity
     opens with are already on the page, so they come last. */
  const lead = new Set(activities.flatMap((a) => activityPhotos(a).slice(0, 2)).map((p) => p.src));
  const taken = new Set<string>();
  /* Pictures already promised to Why go and to the best places. */
  const names = new Set(Array.isArray(d.best) ? d.best.flatMap((b) => (typeof b === "string" ? [clean(b, true)] : [])) : []);
  const promised = new Set([...(d.go?.reasons ?? []).flatMap((r) => (r.img ? [local(r.img, "").src] : [])), ...activities.flatMap((a) => a.places.filter((p) => names.has(p.name)).flatMap((p) => p.photo?.src ?? []))]);
  const seasonCards = SEASONS.flatMap(([name, months, m]) => {
    const text = d.cards?.find((c) => c.name === name)?.text ?? d.when.seasons.find((x) => x.h.startsWith(name))?.p;
    const by = [...activities].sort((a, b) => m.filter((x) => b.best.includes(x)).length - m.filter((x) => a.best.includes(x)).length || a.best.length - b.best.length);
    const all = by.flatMap(activityPhotos), photo = photoOf[name] ?? [...all, ...photos].find((p) => !taken.has(p.src) && !lead.has(p.src) && !promised.has(p.src)) ?? all.find((p) => !taken.has(p.src) && !lead.has(p.src)) ?? photos.find((p) => !taken.has(p.src)) ?? all.find((p) => !taken.has(p.src));
    if (!text || !photo) return [];
    taken.add(photo.src);
    return [{ name, months, text: clean(text), photo, bestFor: d.bestFor?.[name] }];
  });
  /* Why go: a reason names its photograph, or the activity it is about, whose photographs the page has not used yet. */
  const spent = new Set([...taken, ...lead]);
  const reasons = (d.go?.reasons ?? []).map((r) => {
    const L = r.of ? activityPhotos(activities.find((a) => a.activity === r.of) ?? activities[0]) : [], photo = r.img ? local(r.img, r.alt!) : (L.find((p) => !spent.has(p.src)) ?? L.at(-1));
    if (photo) spent.add(photo.src);
    return { title: r.title, text: r.text, photo };
  });
  const turns = Array.from({ length: 12 }, (_, i) => activities.flatMap((a) => a.places.filter((p) => p.photo).slice(i, i + 1))).flat();
  const at = new Map(activities.flatMap((a) => a.places.filter((p) => p.photo).map((p) => [p.name, p] as const)).reverse());
  /* The list beside the map shows a place's first photograph, so here it is another one when the place has it. */
  const pick = (p: Place) => ({ name: p.name, photo: p.blocks.flatMap((b) => (b.type === "figure" ? [b.photo] : [])).at(-1) ?? p.photo!, activity: p.activity, place: p.id });
  const best: Town["best"] = typeof d.best === "number" ? turns.filter((p, i) => turns.findIndex((q) => q.photo!.src === p.photo!.src || q.name === p.name) === i).slice(0, d.best).map(pick) : (d.best ?? []).flatMap((b): Town["best"] => (typeof b === "string" ? (at.has(clean(b, true)) ? [pick(at.get(clean(b, true))!)] : []) : [{ name: b.name, photo: local(b.img, b.alt), activity: b.activity, guide: b.guide }]));
  return {
    id: d.slug,
    kind: "town",
    slug: d.slug,
    name: d.name,
    parent: TOWN_REGION[d.slug] ?? (d.region === "island" ? "vancouver-island" : "mainland"),
    hero: local(d.hero.img, d.hero.alt),
    photos,
    photoOf,
    pairs: Object.fromEntries(Object.entries(d.pairs ?? {}).map(([k, L]) => [k, L.map((p) => local(p.img, p.alt))])),
    standfirst: clean(d.hero.standfirst),
    summary: TOWN_ORDER[d.slug],
    why: { heading: clean(d.why.h2, true), paras: d.why.paras.map((p) => clean(p)), facts: d.why.facts.map((f) => ({ term: f.k, value: clean(f.v) })) },
    nearby: d.nearby,
    order,
    activities,
    eat: eat ? { ...activityFrom(d, [eat], "restaurants"), name: "Where to eat" } : undefined,
    seasons: {
      heading: clean(d.when.h2, true),
      intro: d.when.intro ? clean(d.when.intro) : undefined,
      crowds: d.when.crowds as CrowdLevel[],
      crowdsNote: d.when.crowdsNote ? clean(d.when.crowdsNote) : undefined,
      rows: d.when.rows.map((r) => ({ name: clean(r.name, true), best: r.best, shoulder: r.shoulder ?? [], note: r.note ? clean(r.note) : undefined })),
      periods: d.when.seasons.map((s) => ({ heading: clean(s.h, true), text: clean(s.p) })),
    },
    planning: faqs(d.planning, `${d.slug}-plan`),
    faqs: faqs(d.faqs, `${d.slug}-faq`),
    glance: d.why.facts.map((f) => ({ icon: GLANCE[f.k] ?? "star", term: f.k, value: clean(f.v) })),
    seasonCards: seasonCards.length === 4 ? seasonCards : [],
    getting: d.getting,
    go: d.go ? { lede: d.go.lede, reasons } : undefined,
    best,
    at: PLACES()[d.slug]?.[""],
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

let cache: { towns: Town[]; all: Destination[]; byId: Map<string, Destination> } | null = null;

function tree() {
  if (!cache) {
    const towns = loadTowns();
    const all: Destination[] = [PROVINCE, ...REGIONS, ...towns, ...AREAS];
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

/* ── Articles: Herm's, with their own photographs (scripts/content/) ─────── */

type ArticleJson = { id: string; kind: "guide" | "story" | "experience" | "activity"; location: string; label: string | null; title: string; dek: string; hero: { src: string; w: number; h: number; alt: string } | null; blocks: BlockJson[]; faqs: { question: string; answer: string }[] };

let store: { articles: Article[]; experiences: Map<string, Article> } | null = null;
function articleStore() {
  if (store) return store;
  const articles: Article[] = [], experiences = new Map<string, Article>();
  const dir = "content/articles";
  for (const f of fs.readdirSync(path.join(ROOT, dir)).filter((x) => x.includes("--") && !x.includes("--activity--")).sort()) {
    const j = readJson<ArticleJson>(`${dir}/${f}`);
    const hero = j.hero ? { src: inSite(j.hero.src), alt: j.hero.alt, width: j.hero.w, height: j.hero.h } : (getDestination(j.location)?.hero ?? PROVINCE.hero!);
    const a: Article = { slug: j.id, title: clean(j.title, true), location: j.location, section: j.kind === "story" ? "whale-watching" : "travel-guides", dek: clean(j.dek), hero, kind: j.label ?? "Travel guide", blocks: blocksFrom(j.blocks), faqs: j.faqs };
    if (j.kind === "experience") experiences.set(`${j.location}/${j.id}`, a);
    else articles.push(a);
  }
  return (store = { articles, experiences });
}
export const allArticles = () => articleStore().articles;
export const experienceArticle = (scope: string, id: string) => articleStore().experiences.get(`${scope}/${id}`);
export const guidesFor = (location: string) => allArticles().filter((a) => a.location === location);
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
    const rows = [...readJson<PacedJson[]>("content/itineraries/itineraries-paced.json"), ...readJson<PacedJson[]>("content/itineraries/itineraries-more.json")];
    const alts = readJson<Record<string, string>>("content/itineraries/heroes.json");
    const heroes = new Set(fs.readdirSync(path.join(ROOT, "public/prototype/media/itineraries")).map((f) => f.replace(/\.jpg$/, "")));
    const photos = readJson<Record<string, { src: string; alt: string }>>("content/itineraries/photos.json");
    const own = (slug: string, title: string) => (photos[slug] ? local(photos[slug].src, photos[slug].alt) : heroes.has(slug) ? local(`/prototype/media/itineraries/${slug}.jpg`, alts[slug] ?? title) : undefined);
    /* A title names its towns; Kelowna and the wine country are the Okanagan. "Mount" and "Port" alone name nothing. */
    const townsIn = (t: string) => townNames.filter(([id, n]) => t.includes(n) || (!/^(Mount|Port) /.test(n) && t.includes(n.split(" ")[0])) || (id === "okanagan" && /Kelowna|Penticton|Osoyoos/.test(t))).sort((a, b) => at(t, a[1]) - at(t, b[1])).map(([id]) => id);
    /* Where a trip sleeps says which towns it is in; "the west coast" is both of its towns. */
    const nights = (p: ItineraryPace) => [p.overview.find((f) => f.term === "Base")?.value ?? "", ...p.days.flatMap((d) => [d.overnight ?? "", d.heading])].join(" | ").replace(/west coast/gi, "Tofino, Ucluelet").replace(/Vancouver Island|North Vancouver|Tofino-Long Beach/g, "");
    const inOrder = (title: string, p: ItineraryPace) => [...new Set([...townsIn(nights(p)), ...townsIn(title)])];
    const at = (t: string, n: string) => (t.indexOf(n) + 1 || t.indexOf(n.split(" ")[0]) + 1 || 1e3);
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
      const relaxed = paceFrom(r), towns = inOrder(bare, relaxed);
      const interest = Object.entries(THEME_BY_SLUG).find(([frag]) => slug.includes(frag))?.[1];
      const fallbackTown = getTown(towns[0] ?? "victoria")!;
      const hero = own(slug, title) ?? fallbackTown.hero!;
      return { slug, title, days, interest, towns, hero, paces: { relaxed, fast: v.fast ? paceFrom(v.fast) : undefined } };
    });
    itineraries.sort((a, b) => a.days - b.days || a.title.localeCompare(b.title));
  }
  return itineraries;
}

export const getItinerary = (slug: string) => allItineraries().find((i) => i.slug === slug);
export const itinerariesFor = (townId: string) => allItineraries().filter((i) => i.towns.includes(townId));
