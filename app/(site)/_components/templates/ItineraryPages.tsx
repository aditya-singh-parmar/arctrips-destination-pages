/* Itineraries: the index with Herm's four filters, and one trip with its two paces (D-23). */
import { StayBand } from "../../../../ds/components/Content";
import { Section, SectionHeader } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { INTEREST_ORDER, activityPhotos, allItineraries, cloudinary, getGuide, getTown, local, province } from "../../_lib/content";
import { TOWN_GROUPS } from "../../_lib/island";
import type { Article, Itinerary, Town } from "../../_lib/model";
import { SISTER_BRAND_URL, route, staysIn } from "../../_lib/urls";
import { Actions, BookingPath, StayStrip, stay, inPlace } from "../Booking";
import { Crumbs } from "../PageNav";
import { More, Pair, PhotoTiles, Questions, days, guideTile, tripName } from "../Parts";
import ItineraryDetail from "./ItineraryDetail";
import ItineraryIndex from "./ItineraryIndex";

const bcCrumb = () => ({ label: "British Columbia", href: route.home() });
const townsOf = (t: Itinerary) => t.towns.map(getTown).filter((x): x is Town => !!x);
const placeOf = (t: Itinerary) => {
  const L = townsOf(t).map((x) => x.name);
  if (/mainland bc/i.test(t.title)) return "Across British Columbia";
  if (L.length > 2) return /british columbia/i.test(t.title) ? "British Columbia" : L.some((n) => ["Vancouver", "Whistler", "Okanagan", "Squamish"].includes(n)) ? "Across British Columbia" : "Vancouver Island";
  return L.join(" and ") || (/british columbia|okanagan/i.test(t.title) ? "British Columbia" : "Vancouver Island");
};

const INSPIRE = ["best-places-to-visit-in-british-columbia", "vancouver-island-in-summer", "best-places-to-visit-in-bc-in-fall", "top-20-ski-mountains-in-bc", "visiting-bc-without-a-car", "where-to-stay-on-vancouver-island"];
/** The group a trip is listed under: its one region, or the whole island, or the whole province. */
const regionOf = (t: Itinerary) => {
  const L = [...new Set(t.towns.map((id) => TOWN_GROUPS.findIndex((g) => g.towns.includes(id))))], isle = TOWN_GROUPS.findIndex((g) => g.id === "vancouver");
  return L.length === 1 ? TOWN_GROUPS[L[0]].name : L.length && L.every((i) => i < isle) ? "Around Vancouver Island" : "Across British Columbia";
};
const PAGE_PHOTOS = [local("/prototype/media/squamish/image29.jpg", "Howe Sound winding between dark mountains in evening light"), cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino")];

export function ItinerariesPage() {
  /* A region with one trip lists it with the island's or the province's. */
  const trips = allItineraries(), only = (t: Itinerary) => { const r = regionOf(t); return trips.filter((x) => regionOf(x) === r).length > 1 ? r : t.towns.some((id) => getTown(id)?.parent === "vancouver-island") ? "Around Vancouver Island" : "Across British Columbia"; }, interests = INTEREST_ORDER.filter((i) => trips.some((t) => t.interest === i));
  const going = new Set(trips.flatMap((t) => t.towns));
  return (
    <>
      <Crumbs items={[bcCrumb(), { label: "Itineraries" }]} />
      <Section className="pt-6 pb-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">British Columbia itineraries</h1>
            <p className="max-w-lede text-neutral-900">Discover BC, one journey at a time.</p>
            <p className="max-w-lede text-neutral-700">From one-day city breaks to week-long coastal road trips, explore British Columbia at your own pace, with local experiences and practical travel tips on the way.</p>
            <Actions items={[stay(province(), "Book a stay"), { label: "Travel guides", href: route.guidesHub() }]} />
          </div>
          <Pair photos={PAGE_PHOTOS} />
        </div>
      </Section>
      <Section flush="top">
        <ItineraryIndex
          interests={interests}
          places={TOWN_GROUPS.map((r) => ({ region: r.name, towns: r.towns.filter((t) => going.has(t)).map((t) => ({ id: t, name: getTown(t)!.name })) })).filter((r) => r.towns.length)}
          trips={trips.map((t) => ({ slug: t.slug, name: tripName(t), place: placeOf(t), towns: t.towns, days: t.days, interest: t.interest, region: only(t), paces: t.paces.fast ? ["relaxed", "fast"] : ["relaxed"], hero: t.hero, href: route.itinerary(t.slug) }))}
        />
      </Section>
      <Section id="guides" ground="sunken">
        <div className="mb-9">
          <SectionHeader heading="Find inspiration for your BC getaway" lede="Not sure where to go next? Discover beautiful destinations, seasonal experiences and helpful travel guides for your next British Columbia getaway." align="start" />
        </div>
        <PhotoTiles items={INSPIRE.map(getGuide).filter((g): g is Article => !!g).map(guideTile)} />
        <More href={route.guidesHub()}>Explore all travel guides</More>
      </Section>
      <StayBand heading="Looking for somewhere to stay?" lede="Discover vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={getTown("sooke")!.hero!} href={staysIn("bc")} cta="Find a stay" />
    </>
  );
}

/** Photographs for the stops of a plan: a stop that names a place we have a picture of gets that picture. */
function stopPhotos(t: Itinerary): Record<string, Photo> {
  const places = townsOf(t).flatMap((x) => [...x.activities, ...(x.eat ? [x.eat] : [])].flatMap((ta) => ta.places)).filter((p) => p.photo && p.name.length > 5);
  const out: Record<string, Photo> = {};
  for (const plan of [t.paces.relaxed, t.paces.fast]) for (const d of plan?.days ?? []) for (const s of d.slots) for (const i of s.items) {
    if (i.type !== "stop" || !i.name) continue;
    const hit = places.filter((p) => i.name.toLowerCase().includes(p.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0];
    if (hit) out[i.name] = hit.photo!;
  }
  return out;
}

export function ItineraryPage({ trip }: { trip: Itinerary }) {
  const towns = townsOf(trip), town = towns[0], photos = stopPhotos(trip), west = towns.some((t) => t.id === "tofino" || t.id === "ucluelet");
  /* A trip to both west coast towns gets all five buttons; any other has up to four (one to four, by what it visits). */
  const coast = towns.filter((t) => t.id === "tofino" || t.id === "ucluelet"), others = towns.filter((t) => !coast.includes(t)), both = coast.length === 2, fish = trip.interest === "Fishing" || /fishing/i.test(trip.title);
  const beds = both ? coast : [...coast, ...others].slice(0, west && !others.length ? 1 : 2), ta = coast[0] ?? (town?.activities.length ? town : undefined);
  const whales = { label: "Book whale watching", href: coast[0] ? `${route.activity(coast[0].id, "whale-watching")}#book` : "" }, boat = { label: "Book a fishing trip", href: SISTER_BRAND_URL, external: true };
  const actions = [
    ...(beds.length ? beds.map((t) => stay(t, `Book a stay ${inPlace(t.name)}`)) : [stay(province())]),
    ...(ta ? [{ label: `Things to do ${inPlace(ta.name)}`, href: route.thingsToDo(ta.id) }] : []),
    ...(both || (west && !others.length) ? [whales, boat] : fish ? [boat] : west ? [whales] : []),
  ];
  /* One photograph, one place on the page: the opening, the stops, the questions and the stay band each have their own. */
  const taken = new Set([trip.hero.src, ...Object.values(photos).map((p) => p.src), ...(town?.hero ? [town.hero.src] : [])]);
  const spare = towns.flatMap((t) => [...t.photos, ...t.activities.flatMap(activityPhotos)]).filter((p) => !taken.has(p.src) && taken.add(p.src));
  const [second, ask, end] = spare;
  const name = trip.paces.relaxed.name;
  return (
    <>
      <Crumbs items={[bcCrumb(), { label: "Itineraries", href: route.itineraries() }, { label: trip.title }]} />
      <Section className="pt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">{trip.title}</h1>
            <p className="max-w-lede text-neutral-900">{name && name !== trip.title ? name : `${days(trip.days)} in ${placeOf(trip)}`}</p>
            <Actions items={actions} />
          </div>
          <Pair photos={[trip.hero, ...(second ? [second] : [])]} />
        </div>
      </Section>
      <Section flush="top">
        <ItineraryDetail paces={trip.paces} photos={photos}>
          <div className="[&>aside]:mb-0">
            <StayStrip town={town ?? province()} />
          </div>
        </ItineraryDetail>
      </Section>
      <Questions items={trip.paces.relaxed.faqs} photo={ask} />
      <BookingPath town={town ?? province()} photo={end} />
    </>
  );
}
