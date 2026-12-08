import { DestinationCard, ListRow } from "../../../../../ds/components/Cards";
import { PageIntro } from "../../../../../ds/components/Hero";
import { Grid, Section, SectionHeader } from "../../../../../ds/components/Section";
import { allArticles, allItineraries, allTowns, getDestination } from "../../_lib/content";
import { href, route } from "../../_lib/urls";
import SearchBox, { type SearchEntry } from "./SearchBox";

export function GuidesHub() {
  const articles = allArticles();
  const planned = allTowns().filter((t) => t.planning.length || t.seasons);
  return (
    <>
      <PageIntro heading="Travel guides" lede="Wildlife, the seasons and the questions people ask before they go, for the towns of British Columbia." />
      <Section flush="top">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="Latest guides" align="start" />
          <Grid cols={3}>
            {articles.map((a, i) => (
              <li key={a.slug}>
                <DestinationCard photo={a.hero} priority={i === 0} title={a.title} meta={getDestination(a.location)?.name} text={a.dek} href={href(route.article(a))} cta="Read the guide" />
              </li>
            ))}
          </Grid>
        </div>
      </Section>
      <Section className="border-t border-neutral-150">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="Plan a trip to a town" lede="When to go, itineraries and planning questions, town by town." align="start" />
          <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 md:grid-cols-2">
            {planned.map((t) => (
              <ListRow key={t.id} photo={t.hero} title={`Plan a trip to ${t.name}`} text={t.summary} href={href(route.plan(t.id))} />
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
      <PageIntro heading="Search" lede="Towns, guides and itineraries by name." />
      <Section flush="top">
        <SearchBox entries={entries} />
      </Section>
    </>
  );
}
