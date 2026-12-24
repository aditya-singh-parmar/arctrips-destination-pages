/* The content model. Navigation, URLs and templates read only these types, never the files behind them. */
import type { ArticleBlock } from "../../../ds/components/Article";
import type { Photo } from "../../../ds/cx";
import type { LL } from "../../../ds/explore/map";

export type DestinationKind = "province" | "region" | "town" | "area";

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
  /** One short line: how hard it is, or what it suits. */
  tag?: string;
  /** Its description: short paragraphs, facts on their own lines, tips. */
  blocks: ArticleBlock[];
  /** Where it is on the map; an animal or a tour has none. */
  at?: LL;
};

export type Faq = { id: string; question: string; answer: string };

export type TownActivity = {
  town: string;
  activity: string;
  /** The name this town uses, when it is not the catalog's ("Salmon and halibut fishing"). */
  name: string;
  intro?: string;
  /** The photograph the article opens with. */
  hero?: Photo;
  /** Places under their subheadings (easy, moderate, multi-day). One untitled group when there are none. */
  groups: { title?: string; /** What the article says of the group before its first place. */ intro: ArticleBlock[]; places: Place[] }[];
  /** Every place, in order. */
  places: Place[];
  /** What the article says beyond the places: seasons, safety, what to wear. */
  sections: ArticleBlock[];
  best: number[];
  /** What the best months are about: "Go early, before the wind." */
  note?: string;
  good: number[];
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

export type Glance = { icon: string; term: string; value: string };

export type Town = Destination & {
  kind: "town";
  activities: TownActivity[];
  /** More photographs of the place, for towns whose activities have few. */
  photos: Photo[];
  /** Photographs chosen by hand: of a season ("Spring"), of getting there ("getting"), of an activity on the opening. */
  photoOf: Record<string, Photo>;
  /** The two photographs that open an activity's own page. */
  pairs: Record<string, Photo[]>;
  /** Restaurants: on the map, not an activity (D-50). */
  eat?: TownActivity;
  seasons?: Seasons;
  planning: Faq[];
  /** What people ask before they choose this town; the planning questions stand in when there are none. */
  faqs: Faq[];
  glance: Glance[];
  /** The four seasons as cards; empty for a town whose record has none. */
  seasonCards: { name: string; months: string; text: string; photo: Photo; bestFor?: string }[];
  /** Why go: a line, then the reasons, each with its photograph. */
  go?: { lede: string; reasons: { title: string; text: string; photo?: Photo }[] };
  /** The places to see first, each opening its place on an activity's page, or a guide. */
  best: { name: string; photo: Photo; activity?: string; place?: string; guide?: string }[];
  getting?: { text: string; ways: { icon: string; term: string; value: string }[]; guide?: string };
  at?: LL;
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
  /** Towns the trip visits, in the order it sleeps in them. */
  towns: string[];
  hero: Photo;
  /** Older trips have one plan only; the pace switch hides for them. */
  paces: { relaxed: ItineraryPace; fast?: ItineraryPace };
};

export type Article = {
  slug: string;
  title: string;
  /** "bc", "vancouver-island", or a town id. */
  location: string;
  section: "travel-guides" | "whale-watching" | "kayaking" | "stays" | "fishing";
  dek: string;
  hero: Photo;
  /** The guide type shown on lists, such as "Seasonal guide". */
  kind: string;
  blocks: ArticleBlock[];
  faqs: { question: string; answer: string }[];
};
