/* Itineraries: the index with Herm's four filters, and one trip with its two paces (D-23). */
import { Section } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { INTEREST_ORDER, activityPhotos, allItineraries, getTown, province, regions, townsIn } from "../../_lib/content";
import type { Itinerary, Town } from "../../_lib/model";
import { SISTER_BRAND_URL, route } from "../../_lib/urls";
import { Actions, BookingPath, StayStrip, stay } from "../Booking";
import { Crumbs } from "../PageNav";
import { Pair, Questions, days } from "../Parts";
import ItineraryDetail from "./ItineraryDetail";
import ItineraryIndex from "./ItineraryIndex";

const bcCrumb = () => ({ label: "British Columbia", href: route.home() });
/** The trip's own name ("Highlights of Victoria"); the older plans only have a title, and a name that counts other days than the trip has gives way to it. */
const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];
const nameOf = (t: Itinerary) => {
  const name = t.paces.relaxed.name, said = COUNT.indexOf(name.split(" ")[0]);
  return name.length < 64 && (said < 1 || !/ Days? /.test(name) || said === t.days) ? name : t.title;
};
const townsOf = (t: Itinerary) => t.towns.map(getTown).filter((x): x is Town => !!x);
const placeOf = (t: Itinerary) => {
  const L = townsOf(t).map((x) => x.name);
  if (L.length > 2) return /british columbia/i.test(t.title) ? "British Columbia" : L.some((n) => ["Vancouver", "Whistler", "Okanagan", "Squamish"].includes(n)) ? "Across British Columbia" : "Vancouver Island";
  return L.join(" and ") || (/british columbia|okanagan/i.test(t.title) ? "British Columbia" : "Vancouver Island");
};

export function ItinerariesPage() {
  const trips = allItineraries(), interests = INTEREST_ORDER.filter((i) => trips.some((t) => t.interest === i));
  const going = new Set(trips.flatMap((t) => t.towns));
  const lead = trips.find((t) => t.slug === "wild-west-coast-journey") ?? trips[0], other = trips.find((t) => t.slug === "vancouver-whistler-and-the-sea-to-sky-highway") ?? trips[1];
  return (
    <>
      <Crumbs items={[bcCrumb(), { label: "Itineraries" }]} />
      <Section className="pt-6 pb-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">British Columbia itineraries</h1>
            <p className="max-w-lede text-neutral-900">Discover BC, one journey at a time.</p>
            <p className="max-w-lede text-neutral-700">From one-day city breaks to week-long coastal road trips, explore British Columbia at your own pace, with local experiences and practical travel tips on the way.</p>
          </div>
          <Pair photos={[lead.hero, other.hero]} />
        </div>
      </Section>
      <Section flush="top">
        <ItineraryIndex
          interests={interests}
          places={regions().map((r) => ({ region: r.name, towns: townsIn(r.id).filter((t) => going.has(t.id)).map((t) => ({ id: t.id, name: t.name })) })).filter((r) => r.towns.length)}
          trips={trips.map((t) => ({ slug: t.slug, name: nameOf(t), place: placeOf(t), towns: t.towns, days: t.days, interest: t.interest, paces: t.paces.fast ? ["relaxed", "fast"] : ["relaxed"], hero: t.hero, href: route.itinerary(t.slug) }))}
        />
      </Section>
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
  const beds = towns.slice(0, 2), ta = town?.activities.length ? town : undefined;
  const actions = [
    ...(beds.length ? beds.map((t) => stay(t, `Book a stay in ${t.name}`)) : [stay(province())]),
    ...(ta ? [{ label: "Things to do", href: route.thingsToDo(ta.id) }] : []),
    ...(west ? [{ label: "Book whale watching", href: `${route.activity(towns.find((t) => t.id === "tofino" || t.id === "ucluelet")!.id, "whale-watching")}#book` }] : []),
    ...(west || trip.interest === "Fishing" ? [{ label: "Book a fishing trip", href: SISTER_BRAND_URL, external: true }] : []),
  ];
  const second = Object.values(photos).find((p) => p.src !== trip.hero.src) ?? (town ? activityPhotos(town.activities[0])[0] : undefined);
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
      <Questions items={trip.paces.relaxed.faqs} photo={town?.hero ?? trip.hero} />
      <BookingPath town={town ?? province()} />
    </>
  );
}
