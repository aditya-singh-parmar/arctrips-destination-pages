import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageFor, pages, type Page } from "../_lib/pages";
import { route } from "../_lib/urls";
import ArticlePage from "../_components/templates/ArticlePage";
import { DestinationsHub, RegionPage } from "../_components/templates/Geography";
import { ProvincePage } from "../_components/templates/Province";
import { GuidesHub, SearchPage } from "../_components/templates/Hubs";
import { ItinerariesPage, ItineraryPage } from "../_components/templates/ItineraryPages";
import { ActivityPage, AreaPage, BestTimePage, PlanPage, ThingsToDoPage, TownPage } from "../_components/templates/TownPages";
import { activityById } from "../_lib/catalog";
import { SCOPE_NAME } from "../_lib/experiences";
import { ExperiencePage, ExperiencesPage } from "../_components/templates/Experiences";
import { SubregionPage, VancouverIslandPage } from "../_components/templates/VancouverIsland";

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
    case "search":
      return "Search";
    case "region":
    case "area":
      return p.d.name;
    case "town":
      return `${p.town.name} travel guide`;
    case "things-to-do":
      return `Things to do in ${p.town.name}`;
    case "activity":
      return `${activityById.get(p.ta.activity)?.name} in ${p.town.name}`;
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
    case "subregion":
      return p.d.name;
    case "experiences":
      return `Experiences in ${SCOPE_NAME[p.scope]}`;
    case "experience":
      return p.e?.title ?? `${p.name} on ${SCOPE_NAME[p.scope]}`;
  }
}

/* One sentence for search results, from the record the page is built on; the site default otherwise. */
function description(p: Page): string | undefined {
  switch (p.t) {
    case "province":
      return "Wild coastlines, beautiful lakes, mountain adventures and unforgettable experiences across British Columbia.";
    case "region":
    case "area":
    case "subregion":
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
      return p.e?.dek;
    default:
      return undefined;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = toPath((await params).path);
  const page = pageFor(path);
  if (!page) return {};
  /* "/" shows British Columbia; its canonical is the British Columbia URL, so the page has one address. */
  const canonical = path === "/" ? route.home() : path;
  return { title: title(page), description: description(page), alternates: { canonical } };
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
    case "search":
      return <SearchPage />;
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
      return <ArticlePage article={page.article} />;
    case "itineraries":
      return <ItinerariesPage />;
    case "itinerary":
      return <ItineraryPage trip={page.trip} />;
    case "subregion":
      return <SubregionPage region={page.d} />;
    case "experiences":
      return <ExperiencesPage scope={page.scope} />;
    case "experience":
      return <ExperiencePage scope={page.scope} id={page.id} name={page.name} e={page.e} />;
  }
}
