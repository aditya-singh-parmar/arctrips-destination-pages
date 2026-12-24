/* Lists over the records: every guide by place, every town by region, and a region of the mainland. */
import Image from "next/image";
import Link from "next/link";
import { DestinationCard } from "../../../../ds/components/Cards";
import { StayBand } from "../../../../ds/components/Content";
import { Grid, Section, SectionHeader } from "../../../../ds/components/Section";
import { SectionTabs } from "../../../../ds/components/SectionTabs";
import { activityPhotos, allItineraries, allTowns, getDestination, getGuide, getTown, guidesFor, regions, townsIn } from "../../_lib/content";
import type { Destination } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { STAYS_URL, route, staysIn } from "../../_lib/urls";
import { Actions, StayStrip, inPlace, placeName, stayAt } from "../Booking";
import { Crumbs } from "../PageNav";
import { More, PhotoTiles, TripCards, guideTile } from "../Parts";
import { AERIAL } from "./Province";

const crumb = (label: string) => [{ label: "British Columbia", href: route.home() }, { label }];

export function GuidesHub() {
  /* By place, the island first (Herm): the province, the island, then each town that has guides. */
  const places = ["bc", "vancouver-island", ...allTowns().map((t) => t.id)].map((id) => ({ d: getDestination(id)!, list: guidesFor(id) })).filter((x) => x.list.length);
  return (
    <>
      <Crumbs items={crumb("Travel guides")} />
      <Section className="pt-6 pb-8">
        <div className="flex flex-col gap-4">
          <h1 className="text-display">Travel guides</h1>
          <p className="max-w-lede text-neutral-600">Where to go, when to come, how to get there and where to eat, written place by place.</p>
        </div>
      </Section>
      <SectionTabs label="Travel guides by place" tabs={places.map((x) => ({ id: x.d.id, label: x.d.name }))} />
      {places.map((x, i) => (
        <Section key={x.d.id} id={x.d.id} ground={i % 2 ? "sunken" : "paper"}>
          <div className="mb-9">
            <SectionHeader heading={x.d.name} align="start" />
          </div>
          <PhotoTiles items={x.list.map(guideTile)} />
          {x.d.kind === "town" ? <More href={route.destination(x.d)}>{`Explore ${x.d.name}`}</More> : null}
        </Section>
      ))}
      <StayBand heading="Looking for somewhere to stay?" lede="Vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={getDestination("sooke")!.hero} href={STAYS_URL} cta="Find a stay" />
    </>
  );
}

function TownCards({ towns }: { towns: Destination[] }) {
  return (
    <Grid cols={towns.length < 3 || towns.length === 4 ? 2 : 3}>
      {towns.map((t) => (
        <li key={t.id}>
          <DestinationCard photo={t.hero!} title={t.name} text={t.summary} href={route.destination(t)} />
        </li>
      ))}
    </Grid>
  );
}

export function DestinationsHub() {
  return (
    <>
      <Crumbs items={crumb("Destinations")} />
      <Section className="pt-6 pb-8">
        <div className="flex flex-col gap-4">
          <h1 className="text-display">Destinations</h1>
          <p className="max-w-lede text-neutral-600">British Columbia by region and the towns in each.</p>
        </div>
      </Section>
      <SectionTabs label="Regions" tabs={regions().map((r) => ({ id: r.id, label: r.name }))} />
      {regions().map((r, i) => (
        <Section key={r.id} id={r.id} ground={i % 2 ? "sunken" : "paper"}>
          <div className="mb-9">
            <SectionHeader heading={r.name} lede={r.summary} align="start" />
          </div>
          <TownCards towns={townsIn(r.id)} />
          <More href={route.destination(r)}>{`Explore ${r.name === "The Mainland" ? "the Mainland" : placeName(r.name)}`}</More>
        </Section>
      ))}
      <StayBand heading="Looking for somewhere to stay?" lede="Vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={AERIAL} href={staysIn("bc")} cta="Find a stay" />
    </>
  );
}

export function RegionPage({ region }: { region: Destination }) {
  const towns = townsIn(region.id), ids = new Set(towns.map((t) => t.id)), name = region.name === "The Mainland" ? "the Mainland" : region.name;
  const trips = allItineraries().filter((i) => i.towns.some((t) => ids.has(t))).slice(0, 6), guides = towns.flatMap((t) => guidesFor(t.id)), wide = guides.length ? guides : ["best-places-to-visit-in-british-columbia", "visiting-bc-without-a-car", "renting-a-car-in-bc", "what-to-pack-for-a-bc-road-trip"].flatMap((s) => getGuide(s) ?? []);
  const lead = towns.filter((t) => t.hero).slice(0, 4);
  return (
    <>
      <Crumbs items={trail(region.id)} />
      <section className="lm-open mx-auto w-full max-w-wrap px-gutter">
        <div className="lm-intro">
          <h1 className="text-display">{region.name}</h1>
          <p className="max-w-[44ch] text-neutral-900">{region.standfirst}</p>
          <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Itineraries", href: "#plan" }]} />
        </div>
        {lead.length > 1 ? (
          <div className={`lm-tiles lm-n${lead.length}`}>
            {lead.map((t) => (
              <Link key={t.id} href={route.destination(t)} className="lm-tile">
                <Image src={t.hero!.src} alt={t.hero!.alt} fill priority sizes="(min-width: 1080px) 340px, 50vw" />
                <span>{t.name}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="relative min-h-90 overflow-hidden rounded-card bg-neutral-100">
            <Image src={region.hero!.src} alt={region.hero!.alt} fill priority sizes="(min-width: 1080px) 680px, 100vw" className="object-cover" />
          </div>
        )}
      </section>
      <Section id="towns" ground="sunken">
        <div className="mb-9">
          <SectionHeader heading={`Towns ${inPlace(name)}`} lede={region.summary} align="start" />
        </div>
        <TownCards towns={towns} />
        <div className="mt-12 [&>aside]:mb-0">
          <StayStrip town={{ id: "bc", name }} />
        </div>
      </Section>
      {trips.length ? (
        <Section id="plan">
          <div className="mb-9">
            <SectionHeader heading="Plan your trip" lede="Itineraries that pass through these towns." align="start" />
          </div>
          <TripCards trips={trips} />
          <More href={route.itineraries()}>All itineraries</More>
        </Section>
      ) : null}
      <Section id="guides" className="border-t border-neutral-150">
        <div className="mb-9">
          <SectionHeader heading="Travel guides" align="start" />
        </div>
        <PhotoTiles items={wide.map(guideTile)} />
        <More href={route.guidesHub()}>All travel guides</More>
      </Section>
      <StayBand heading={stayAt(name)} lede="Vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={region.id === "mainland" ? region.hero : towns.flatMap((t) => activityPhotos(getTown(t.id)!.activities[0]))[2] ?? region.hero} href={STAYS_URL} cta="Find a stay" />
    </>
  );
}
