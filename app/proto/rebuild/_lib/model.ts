/* The content model from docs/rebuild.md section 2. In the rebuild these are Supabase rows;
   in the prototype they are loaded from content/ (see content.ts). Navigation, URLs and
   templates read only these types, never page files. */
import type { Photo } from "@arctrips/ui/lib/types";

export type DestinationKind = "province" | "region" | "town" | "area" | "subregion";

export type Fact = { term: string; value: string };

export type Destination = {
  id: string;
  kind: DestinationKind;
  slug: string;
  name: string;
  /** Parent destination id; the province has none. */
  parent?: string;
  /** Regions only: whether the region shows as a crumb (Vancouver Island yes, Mainland no). */
  inBreadcrumb?: boolean;
  hero?: Photo;
  standfirst?: string;
  why?: { heading: string; paras: string[]; facts: Fact[] };
  /** One short line used on cards and lists. */
  summary?: string;
  nearby: string[];
  order: number;
  /** Subregions only: the destinations listed under it, each with the name the region page uses (Hermelie, 2026-12-04). */
  members?: { id: string; label: string }[];
  /** Subregions only: the member town whose hero stands for the subregion. */
  heroTown?: string;
};

export type BookingPath = "stays" | "coming-soon" | "sister-brand";

export type Activity = {
  id: string;
  name: string;
  /** The URL section: things-to-do, whale-watching, kayaking or fishing. */
  section: "things-to-do" | "whale-watching" | "kayaking" | "fishing";
  booking: BookingPath;
};

export type Place = {
  id: string;
  name: string;
  town: string;
  activity: string;
  photo?: Photo;
  text: string;
  note?: string;
};

export type Faq = { id: string; question: string; answer: string };

export type TownActivity = {
  town: string;
  activity: string;
  intro?: string;
  places: Place[];
  faqs: Faq[];
};

export type CrowdLevel = 1 | 2 | 3 | 4;

export type SeasonRow = { name: string; best: number[]; shoulder: number[]; note?: string };

export type Seasons = {
  heading: string;
  intro?: string;
  crowds: CrowdLevel[];
  crowdsNote?: string;
  rows: SeasonRow[];
  periods: { heading: string; text: string }[];
};

export type Town = Destination & {
  kind: "town";
  activities: TownActivity[];
  seasons?: Seasons;
  planning: Faq[];
};

export type ItineraryItem =
  | { type: "stop"; name: string; text: string[]; allow?: string; notes: { label?: string; text: string }[] }
  | { type: "travel"; text: string }
  | { type: "meal"; label: string; text: string };

export type ItineraryDay = {
  heading: string;
  overnight?: string;
  slots: { slot: string; items: ItineraryItem[] }[];
};

export type ItineraryPace = {
  pace: "relaxed" | "fast";
  name: string;
  meta: string;
  intro: string[];
  overview: Fact[];
  days: ItineraryDay[];
  alts: { name: string; text: string; allow?: string }[];
  tips: string[];
  faqs: Faq[];
};

export type Itinerary = {
  slug: string;
  title: string;
  days: number;
  interest?: string;
  towns: string[];
  hero: Photo;
  /** Older trips have one plan only; the pace switch hides for them. */
  paces: { relaxed: ItineraryPace; fast?: ItineraryPace };
};

export type Article = {
  slug: string;
  title: string;
  /** Province id for a province-wide guide, or a town id. */
  location: string;
  section: "travel-guides" | "whale-watching" | "kayaking" | "stays" | "fishing";
  activity?: string;
  dek: string;
  hero: Photo;
  publishedAt: string;
  readingMinutes: number;
  /** The guide type shown above the title on lists, such as "Seasonal guide". */
  kind?: string;
};
