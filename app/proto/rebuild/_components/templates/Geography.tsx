/* A region (the Mainland, the Kootenay Rockies) and the Destinations hub: lists over the tree, ordered by the
   records (D-25, D-26). British Columbia and Vancouver Island have their own pages (Province.tsx, VancouverIsland.tsx). */
import { BookOpen } from "lucide-react";
import { ArrowLink, ButtonLink } from "../../../../../ds/components/Button";
import { DestinationCard, ListRow } from "../../../../../ds/components/Cards";
import { EmptyState } from "../../../../../ds/components/Content";
import { PageIntro, SplitHero } from "../../../../../ds/components/Hero";
import { Grid, Section, SectionHeader } from "../../../../../ds/components/Section";
import { allArticles, allItineraries, regions, townsIn } from "../../_lib/content";
import type { Destination } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { STAYS_URL, href, route } from "../../_lib/urls";
import PageNav from "../PageNav";

const onName = (r: Destination) => (r.name === "The Mainland" ? "the Mainland" : r.name);

/* A region's towns: the first three as photo cards, the rest as a dense list, so 15 towns never become card soup. */
function TownsOf({ region }: { region: Destination }) {
  const towns = townsIn(region.id);
  const [lead, rest] = [towns.slice(0, 3), towns.slice(3)];
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionHeader heading={region.name} lede={region.summary} align="start" />
        <ArrowLink href={href(route.destination(region))}>{`All of ${region.name}`}</ArrowLink>
      </div>
      <Grid cols={3}>
        {lead.map((t) => (
          <li key={t.id}>
            <DestinationCard photo={t.hero!} meta={region.name} title={t.name} text={t.summary} href={href(route.destination(t))} aspect="aspect-4/5" sizes="(min-width: 1024px) 380px, (min-width: 640px) 33vw, 100vw" />
          </li>
        ))}
      </Grid>
      {rest.length ? (
        <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 md:grid-cols-2">
          {rest.map((t) => (
            <ListRow key={t.id} photo={t.hero} title={t.name} text={t.summary} href={href(route.destination(t))} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function RegionPage({ region }: { region: Destination }) {
  const towns = townsIn(region.id);
  const ids = new Set(towns.map((t) => t.id));
  const guides = allArticles().filter((a) => ids.has(a.location));
  const trips = allItineraries().filter((i) => i.towns.some((t) => ids.has(t))).slice(0, 6);
  return (
    <>
      <PageNav
        label={region.name}
        trail={trail(region.id)}
        sections={[
          { id: "towns", label: "Towns" },
          { id: "guides", label: "Travel guides" },
          { id: "plan", label: "Plan your trip" },
        ]}
      />
      <SplitHero heading={region.name} lede={region.standfirst!} photo={region.hero!} />
      <Section id="towns" className="border-t border-neutral-150">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="Towns" lede="In the order you travel them." align="start" />
          <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 md:grid-cols-2">
            {towns.map((t) => (
              <ListRow key={t.id} photo={t.hero} title={t.name} text={t.summary} href={href(route.destination(t))} />
            ))}
          </ul>
          <div>
            <ButtonLink href={STAYS_URL} variant="primary" external>{`Find a stay on ${onName(region)}`}</ButtonLink>
          </div>
        </div>
      </Section>
      <Section id="guides" ground="sunken">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="Travel guides" lede={`Guides written for towns on ${onName(region)}.`} align="start" />
          {guides.length ? (
            <Grid cols={3}>
              {guides.map((a) => (
                <li key={a.slug}>
                  <DestinationCard photo={a.hero} title={a.title} text={a.dek} href={href(route.article(a))} cta="Read the guide" />
                </li>
              ))}
            </Grid>
          ) : (
            <EmptyState icon={BookOpen} heading="No guides here yet" body="Guides for these towns are being written. The town pages already cover what to do and when to go." action={{ label: "All travel guides", href: href(route.guidesHub()) }} />
          )}
        </div>
      </Section>
      <Section id="plan">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeader heading="Plan your trip" lede="Itineraries that pass through these towns." align="start" />
            <ArrowLink href={href(route.itineraries())}>All itineraries</ArrowLink>
          </div>
          <Grid cols={3}>
            {trips.map((i) => (
              <li key={i.slug}>
                <DestinationCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={href(route.itinerary(i.slug))} cta="View itinerary" />
              </li>
            ))}
          </Grid>
        </div>
      </Section>
    </>
  );
}

export function DestinationsHub() {
  return (
    <>
      <PageIntro heading="Destinations" lede="British Columbia by region, with the towns in each in the order you travel them." />
      <Section flush="top">
        <div className="flex flex-col gap-24">
          {regions().map((r) => (
            <TownsOf key={r.id} region={r} />
          ))}
        </div>
      </Section>
    </>
  );
}
