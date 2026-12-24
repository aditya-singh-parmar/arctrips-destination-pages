/* Lists over the records: every guide by place, every town by region, and a region of the mainland. */
import { StayBand } from "../../../../ds/components/Content";
import { Section, SectionHeader } from "../../../../ds/components/Section";
import { Opening } from "../../../../ds/explore/Opening";
import { SectionTabs } from "../../../../ds/components/SectionTabs";
import { activityPhotos, allItineraries, allTowns, getDestination, getGuide, getTown, guidesFor, local, townsIn } from "../../_lib/content";
import { tabName } from "../../_lib/catalog";
import { crowdsOf, placeStops, townStop, type Leg } from "../../_lib/explore";
import { islandFrame } from "../../_lib/island";
import type { Destination } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { STAYS_URL, route, staysIn } from "../../_lib/urls";
import { Around } from "../Around";
import { Actions, inPlace, placeName, stayAt } from "../Booking";
import { Crumbs } from "../PageNav";
import { More, Pair, PhotoTiles, TripCards, guideTile } from "../Parts";
import { AERIAL, BC_SAYS } from "./Province";
import { says } from "./TownPages";

const crumb = (label: string) => [{ label: "British Columbia", href: route.home() }, { label }];

export function GuidesHub() {
  /* By place, the island first (Herm): the province, the island, then each town that has guides. */
  const places = ["bc", "vancouver-island", ...allTowns().map((t) => t.id)].map((id) => ({ d: getDestination(id)!, list: guidesFor(id) })).filter((x) => x.list.length);
  return (
    <>
      <Crumbs items={crumb("Travel guides")} />
      <Section className="pt-6 pb-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">Travel guides</h1>
            <p className="max-w-lede text-neutral-600">Where to go, when to come, how to get there and where to eat, written place by place.</p>
            <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Itineraries", href: route.itineraries() }]} />
          </div>
          <Pair photos={[local("/prototype/media/sooke/image28.jpg", getDestination("sooke")!.hero!.alt), AERIAL]} />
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

/* Every town, region by region: the island's as its own page groups them (Sam), then the mainland and the Kootenays. */
const everywhere = (): Leg[] => {
  const vi = route.destination(getDestination("vancouver-island")!), hub = (id: string) => route.destination(getDestination(id)!);
  const island = islandFrame().regions.map((r) => {
    const ids = townsIn("vancouver-island").filter((t) => r.towns.some((x) => x.href === route.destination(t))).sort((x, y) => r.towns.findIndex((t) => t.name === x.name) - r.towns.findIndex((t) => t.name === y.name)).map((t) => t.id);
    const place = r.id === "west-coast" ? "West Coast" : `${r.name} Island`;
    return { id: r.id, tab: place, name: `Vancouver Island: ${r.id === "west-coast" ? "the west coast" : `the ${r.name.toLowerCase()}`}`, stops: ids.map((id) => townStop(id)), of: ids.slice(0, 2), more: { label: "See the whole island", href: `${vi}#map` } };
  });
  return [
    ...island,
    { id: "vancouver", tab: "Vancouver", name: "Vancouver", text: getTown("vancouver")!.summary, stops: placeStops("vancouver", 4), of: ["vancouver"], more: { label: "Explore Vancouver", href: hub("vancouver") } },
    { id: "whistler", tab: "Whistler and Squamish", name: "Whistler and Squamish", stops: [townStop("whistler"), townStop("squamish")], of: ["whistler", "squamish"], max: 9.4, more: { label: "Explore the Mainland", href: hub("mainland") } },
    { id: "okanagan", tab: "Okanagan", name: "Okanagan", text: getTown("okanagan")!.summary, stops: placeStops("okanagan", 4), of: ["okanagan"], more: { label: "Explore the Okanagan", href: hub("okanagan") } },
    { id: "kootenay-rockies", tab: "Kootenay Rockies", name: "Kootenay Rockies", text: getDestination("kootenay-rockies")!.summary, stops: [townStop("nelson"), ...placeStops("nelson", 3)], of: ["nelson"], max: 9.4, more: { label: "Explore the Kootenay Rockies", href: hub("kootenay-rockies") } },
  ];
};

export function DestinationsHub() {
  return (
    <>
      <Crumbs items={crumb("Destinations")} />
      <Section className="pt-6 pb-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">Destinations</h1>
            <p className="max-w-lede text-neutral-900">British Columbia by region and the towns in each. The map follows as you read; select a town to see where it is.</p>
            <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Itineraries", href: route.itineraries() }]} />
          </div>
          <Pair photos={[AERIAL, local("/prototype/media/squamish/image1.jpg", "Howe Sound seen from a rocky viewpoint")]} />
        </div>
      </Section>
      <Around legs={everywhere()} stays={getDestination("bc")!} />
      <StayBand heading="Looking for somewhere to stay?" lede="Vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={AERIAL} href={staysIn("bc")} cta="Find a stay" />
    </>
  );
}

export function RegionPage({ region }: { region: Destination }) {
  const towns = townsIn(region.id), ids = new Set(towns.map((t) => t.id)), name = region.name === "The Mainland" ? "the Mainland" : region.name;
  const trips = allItineraries().filter((i) => i.towns.some((t) => ids.has(t))).slice(0, 6), guides = towns.flatMap((t) => guidesFor(t.id)), wide = guides.length ? guides : ["best-places-to-visit-in-british-columbia", "visiting-bc-without-a-car", "renting-a-car-in-bc", "what-to-pack-for-a-bc-road-trip"].flatMap((s) => getGuide(s) ?? []);
  /* What is best in each month, one activity from every town before a second from any. */
  const turns = Array.from({ length: 8 }, (_, i) => towns.flatMap((t) => t.activities.slice(i, i + 1).map((ta) => ({ t, ta })))).flat();
  const seen = new Set<string>();
  const tiles = turns.flatMap(({ t, ta }) => {
    const all = activityPhotos(ta), photo = [...all.slice(2), ...all].find((p) => !seen.has(p.src)) ?? (seen.has(t.hero!.src) ? undefined : t.hero);
    if (!photo || !ta.best.length) return [];
    seen.add(photo.src);
    return [{ id: `${t.id}-${ta.activity}`, name: `${tabName(ta.activity, ta.name)} ${inPlace(t.name)}`, best: ta.best, good: ta.good, photo: { src: photo.src, alt: photo.alt }, href: route.activity(t.id, ta.activity) }];
  });
  const legs: Leg[] = towns.map((t) => ({ id: t.id, tab: t.name, name: t.name, text: t.summary, stops: placeStops(t.id, 5), of: [t.id], more: { label: `Explore ${placeName(t.name)}`, href: route.destination(t) } }));
  return (
    <>
      <Crumbs items={trail(region.id)} />
      <Opening crowds={crowdsOf(towns)} says={towns.length === 1 ? says(towns[0]) : BC_SAYS} tiles={tiles}>
        <h1 className="text-display">{region.name}</h1>
        <p className="max-w-[44ch] text-body text-neutral-900">{region.standfirst}</p>
        <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Itineraries", href: route.itineraries() }]} />
      </Opening>
      <Around id="towns" heading={`Find your way around ${placeName(name)}`} legs={legs} stays={{ id: "bc", name }} where={{ label: "All destinations", href: route.destinationsHub() }} />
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
