import { Section } from "@arctrips/ui/layout-and-surfaces";
import { SectionIntro } from "@arctrips/ui/typography";
import { allArticles, allItineraries, allTowns, getDestination } from "../../_lib/content";
import { href, route } from "../../_lib/urls";
import { PhotoCard, RowLink } from "../Cards";
import PageNav from "../PageNav";
import SearchBox, { type SearchEntry } from "./SearchBox";

export function GuidesHub() {
  const articles = allArticles();
  const planned = allTowns().filter((t) => t.planning.length || t.seasons);
  return (
    <>
      <PageNav label="Travel guides" trail={[{ label: "Travel guides" }]} />
      <Section spacing="compact">
        <SectionIntro level={1} heading="Travel guides" lede="Wildlife, the seasons and the questions people ask before they go, for the towns of British Columbia." />
      </Section>
      <Section spacing="compact" className="pt-0">
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Latest guides" />
          <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {articles.map((a, i) => (
              <li key={a.slug}>
                <PhotoCard photo={a.hero} priority={i === 0} title={a.title} meta={getDestination(a.location)?.name} text={a.dek} href={href(route.article(a))} />
              </li>
            ))}
          </ul>
        </div>
      </Section>
      <Section divider>
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Plan a trip to a town" lede="When to go, itineraries and planning questions, town by town." />
          <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 pt-4 md:grid-cols-2">
            {planned.map((t) => (
              <RowLink key={t.id} photo={t.hero} title={`Plan a trip to ${t.name}`} text={t.summary} href={href(route.plan(t.id))} />
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}

export function SearchPage() {
  const entries: SearchEntry[] = [
    ...allTowns().map((t) => ({ kind: "Town" as const, title: t.name, text: t.summary ?? "", href: href(route.destination(t)) })),
    ...allArticles().map((a) => ({ kind: "Guide" as const, title: a.title, text: a.dek, href: href(route.article(a)) })),
    ...allItineraries().map((i) => ({ kind: "Itinerary" as const, title: i.title, text: `${i.days} ${i.days === 1 ? "day" : "days"}`, href: href(route.itinerary(i.slug)) })),
  ];
  return (
    <>
      <PageNav label="Search" trail={[{ label: "Search" }]} />
      <Section spacing="compact">
        <SectionIntro level={1} heading="Search" lede="Towns, guides and itineraries by name." />
      </Section>
      <Section spacing="compact" className="pt-0">
        <SearchBox entries={entries} />
      </Section>
    </>
  );
}
