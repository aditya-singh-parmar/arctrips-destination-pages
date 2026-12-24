import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageFor, pages, type Page } from "../_lib/pages";
import { route } from "../_lib/urls";
import { DestinationsHub, GuidesHub, RegionPage } from "../_components/templates/Hubs";
import { ItinerariesPage, ItineraryPage } from "../_components/templates/ItineraryPages";
import { ProvincePage } from "../_components/templates/Province";
import { ExperiencePage, ExperiencesPage, GuidePage } from "../_components/templates/Reading";
import { ActivityPage, AreaPage, BestTimePage, PlanPage, ThingsToDoPage, TownPage } from "../_components/templates/TownPages";
import { VancouverIslandPage } from "../_components/templates/VancouverIsland";
import { activityPhotos, getDestination } from "../_lib/content";
import { SCOPE_NAME } from "../_lib/experiences";

type Props = { params: Promise<{ path?: string[] }> };

const toPath = (segments?: string[]) => `/${(segments ?? []).join("/")}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ path: [] }, ...[...pages().keys()].map((p) => ({ path: p.split("/").filter(Boolean) }))];
}

function title(p: Page): string {
  switch (p.t) {
    case "province":
      return "British Columbia";
    case "destinations-hub":
      return "Destinations";
    case "guides-hub":
      return "Travel guides";
    case "region":
    case "area":
      return p.d.name;
    case "town":
      return `${p.town.name} travel guide`;
    case "things-to-do":
      return `Things to do in ${p.town.name}`;
    case "activity":
      return `${p.ta.name} in ${p.town.name}`;
    case "plan":
      return `Plan a trip to ${p.town.name}`;
    case "best-time":
      return `Best time to visit ${p.town.name}`;
    case "article":
      return p.article.title;
    case "itineraries":
      return "Itineraries";
    case "itinerary":
      return p.trip.title;
    case "experiences":
      return `Experiences in ${SCOPE_NAME[p.scope]}`;
    case "experience":
      return p.article?.title ?? `${p.name} on ${SCOPE_NAME[p.scope]}`;
  }
}

/* One sentence for search results, from the record the page is built on; the site default otherwise. */
function description(p: Page): string | undefined {
  switch (p.t) {
    case "province":
      return "Wild coastlines, beautiful lakes, mountain adventures and unforgettable experiences across British Columbia.";
    case "region":
    case "area":
      return p.d.standfirst ?? p.d.summary;
    case "town":
    case "plan":
    case "best-time":
    case "things-to-do":
      return p.town.standfirst ?? p.town.summary;
    case "activity":
      return p.ta.intro ?? p.town.standfirst;
    case "article":
      return p.article.dek;
    case "experience":
      return p.article?.dek;
    case "itinerary":
      return p.trip.paces.relaxed.intro[0];
    case "experiences":
      return `The best things to do ${p.scope === "bc" ? "in British Columbia" : "on Vancouver Island"}, from whale watching and fishing to hiking, surfing and kayaking, with when to go and where.`;
    case "itineraries":
      return "Day by day itineraries for British Columbia, from one day in Victoria to two weeks across the province, each with a relaxed and a fast pace.";
    case "guides-hub":
      return "Travel guides to British Columbia, Vancouver Island, Tofino, Ucluelet and Victoria: where to go, when to come, how to get there and where to eat.";
    case "destinations-hub":
      return "Every ArcTrips destination in British Columbia: Vancouver Island, the Mainland and the Kootenay Rockies, town by town.";
    default:
      return undefined;
  }
}

/** Search results cut a description near 160 characters; end on a whole sentence or word instead. */
function short(t?: string) {
  if (!t || t.length <= 165) return t;
  const s = t.slice(0, 165), stop = s.lastIndexOf(". ");
  return stop > 80 ? s.slice(0, stop + 1) : `${s.slice(0, s.lastIndexOf(" ")).replace(/[,;:]$/, "")}`;
}

/** The picture a shared link shows: the page's own. */
function image(p: Page) {
  switch (p.t) {
    case "town":
    case "things-to-do":
    case "plan":
    case "best-time":
      return p.town.hero;
    case "activity":
      return activityPhotos(p.ta)[0] ?? p.town.hero;
    case "region":
    case "area":
      return p.d.hero;
    case "article":
      return p.article.hero;
    case "experience":
      return p.article?.hero;
    case "itinerary":
      return p.trip.hero;
    default:
      return getDestination("bc")?.hero;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = toPath((await params).path);
  const page = pageFor(path);
  if (!page) return {};
  /* "/" shows British Columbia; its canonical is the British Columbia URL, so the page has one address. */
  const canonical = path === "/" ? route.home() : path;
  const photo = image(page), t = title(page), d = short(description(page));
  return { title: t, description: d, alternates: { canonical }, openGraph: { title: t, description: d, url: canonical, siteName: "ArcTrips", type: page.t === "article" ? "article" : "website", images: photo ? [{ url: photo.src, alt: photo.alt }] : undefined } };
}

export default async function SitePage({ params }: Props) {
  const page = pageFor(toPath((await params).path));
  if (!page) notFound();
  switch (page.t) {
    case "province":
      return <ProvincePage />;
    case "destinations-hub":
      return <DestinationsHub />;
    case "guides-hub":
      return <GuidesHub />;
    case "region":
      return page.d.id === "vancouver-island" ? <VancouverIslandPage /> : <RegionPage region={page.d} />;
    case "area":
      return <AreaPage area={page.d} />;
    case "town":
      return <TownPage town={page.town} />;
    case "things-to-do":
      return <ThingsToDoPage town={page.town} />;
    case "activity":
      return <ActivityPage town={page.town} ta={page.ta} />;
    case "plan":
      return <PlanPage town={page.town} />;
    case "best-time":
      return <BestTimePage town={page.town} />;
    case "article":
      return <GuidePage article={page.article} />;
    case "itineraries":
      return <ItinerariesPage />;
    case "itinerary":
      return <ItineraryPage trip={page.trip} />;
    case "experiences":
      return <ExperiencesPage scope={page.scope} />;
    case "experience":
      return <ExperiencePage scope={page.scope} id={page.id} name={page.name} article={page.article} />;
  }
}
