/* Province, region and the Destinations hub: lists over the tree, ordered by the records (D-25, D-26). */
import { ArrowLink, Button } from "@arctrips/ui/buttons-and-links";
import { DefinitionList } from "@arctrips/ui/data-display";
import { EmptyState } from "@arctrips/ui/feedback-and-status";
import { Section } from "@arctrips/ui/layout-and-surfaces";
import { DestinationCard, HeroBlock } from "@arctrips/ui/marketing-sections";
import { SectionIntro } from "@arctrips/ui/typography";
import { allArticles, allItineraries, province, regions, townsIn } from "../../_lib/content";
import type { Destination } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { STAYS_URL, href, route } from "../../_lib/urls";
import { PhotoCard, RowLink } from "../Cards";
import PageNav from "../PageNav";

/* A region's towns: the first three as photo cards, the rest as a dense list, so 15 towns never become card soup. */
function TownsOf({ region, headingLevel = 2 }: { region: Destination; headingLevel?: 2 | 3 }) {
  const towns = townsIn(region.id);
  const [lead, rest] = [towns.slice(0, 3), towns.slice(3)];
  const id = `towns-${region.id}`;
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionIntro level={headingLevel} id={id} heading={region.name} lede={region.summary} />
        <ArrowLink href={href(route.destination(region))}>{`All of ${region.name}`}</ArrowLink>
      </div>
      <ul aria-labelledby={id} className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {lead.map((t) => (
          <li key={t.id}>
            <DestinationCard destination={{ name: t.name, region: region.name, photo: t.hero!, listingsCount: 0, href: href(route.destination(t)), blurb: t.summary }} countLabel={null} aspect="3/4" />
          </li>
        ))}
      </ul>
      {rest.length ? (
        <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 pt-4 md:grid-cols-2">
          {rest.map((t) => (
            <RowLink key={t.id} photo={t.hero} title={t.name} text={t.summary} href={href(route.destination(t))} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function PlanLinks() {
  return (
    <ul className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
      <RowLink title="Itineraries" text="From one day in a town to two weeks across the province, at a relaxed or a fast pace." href={href(route.itineraries())} />
      <RowLink title="Travel guides" text="Wildlife, the seasons, where to eat, and the guide to each activity." href={href(route.guidesHub())} />
      <RowLink title="Search" text="Any town, guide or itinerary by name." href={href(route.search())} />
    </ul>
  );
}

export function ProvincePage() {
  const bc = province();
  return (
    <>
      <PageNav
        label="British Columbia"
        trail={trail(bc.id)}
        sections={[
          { id: "regions", label: "Regions" },
          { id: "getting-around", label: "Getting around" },
          { id: "plan", label: "Plan your trip" },
        ]}
      />
      <HeroBlock
        title={bc.name}
        lede={bc.standfirst!}
        photo={bc.hero!}
        actions={
          <div className="flex flex-wrap gap-3">
            <Button href="#regions" variant="onNavy" size="lg">
              Explore the regions
            </Button>
          </div>
        }
      />
      <Section id="regions" className="scroll-mt-48">
        <div className="flex flex-col gap-24">
          {regions().map((r) => (
            <TownsOf key={r.id} region={r} />
          ))}
        </div>
      </Section>
      <Section id="getting-around" ground="sunken" className="scroll-mt-48">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <SectionIntro heading="Getting around" lede="Ferries, roads and airports between the mainland and the island." />
          <DefinitionList items={bc.why!.facts.map((f) => ({ term: f.term, description: f.value }))} dividers valueWeight="regular" />
        </div>
      </Section>
      <Section id="plan" className="scroll-mt-48">
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Plan your trip" />
          <PlanLinks />
        </div>
      </Section>
    </>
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
      <HeroBlock layout="split" title={region.name} lede={region.standfirst!} photo={region.hero!} actions={<Button href={STAYS_URL} variant="primary" size="lg">{`Find a stay on ${region.name === "The Mainland" ? "the Mainland" : region.name}`}</Button>} />
      <Section id="towns" divider className="scroll-mt-48">
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Towns" lede="In the order you travel them." />
          <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 pt-4 md:grid-cols-2">
            {towns.map((t) => (
              <RowLink key={t.id} photo={t.hero} title={t.name} text={t.summary} href={href(route.destination(t))} />
            ))}
          </ul>
        </div>
      </Section>
      <Section id="guides" ground="sunken" className="scroll-mt-48">
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Travel guides" lede={`Guides written for towns on ${region.name === "The Mainland" ? "the Mainland" : region.name}.`} />
          {guides.length ? (
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {guides.map((a) => (
                <li key={a.slug}>
                  <PhotoCard photo={a.hero} title={a.title} text={a.dek} href={href(route.article(a))} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No guides here yet" body="Guides for these towns are being written. The town pages already cover what to do and when to go." action={<Button href={href(route.guidesHub())} variant="secondary">All travel guides</Button>} />
          )}
        </div>
      </Section>
      <Section id="plan" className="scroll-mt-48">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionIntro heading="Plan your trip" lede="Itineraries that pass through these towns." />
            <ArrowLink href={href(route.itineraries())}>All itineraries</ArrowLink>
          </div>
          <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {trips.map((i) => (
              <li key={i.slug}>
                <PhotoCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={href(route.itinerary(i.slug))} />
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}

export function DestinationsHub() {
  return (
    <>
      <PageNav label="Destinations" trail={[{ label: "Destinations" }]} />
      <Section spacing="compact">
        <SectionIntro level={1} heading="Destinations" lede="British Columbia by region, with the towns in each in the order you travel them." />
      </Section>
      <Section spacing="compact" className="pt-0">
        <div className="flex flex-col gap-24">
          {regions().map((r) => (
            <TownsOf key={r.id} region={r} />
          ))}
        </div>
      </Section>
    </>
  );
}
