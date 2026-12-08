import { Section } from "@arctrips/ui/layout-and-surfaces";
import { FaqSection, HeroBlock } from "@arctrips/ui/marketing-sections";
import { SectionIntro } from "@arctrips/ui/typography";
import { INTEREST_ORDER, allItineraries, getTown, province } from "../../_lib/content";
import type { Itinerary } from "../../_lib/model";
import { href, route } from "../../_lib/urls";
import BookingPath from "../BookingPath";
import PageNav from "../PageNav";
import ItineraryDetail from "./ItineraryDetail";
import ItineraryIndex from "./ItineraryIndex";

const bcCrumb = () => ({ label: "British Columbia", href: href(route.home()) });

export function ItinerariesPage() {
  const trips = allItineraries();
  const interests = INTEREST_ORDER.filter((i) => trips.some((t) => t.interest === i));
  return (
    <>
      <PageNav label="Itineraries" trail={[bcCrumb(), { label: "Itineraries" }]} />
      <Section spacing="compact">
        <SectionIntro level={1} heading="Itineraries" lede="Day by day plans, from one day in a single town to two weeks across the coast, the mountains and wine country. Pick a length, an interest and a pace." />
      </Section>
      <Section spacing="compact" className="pt-0">
        <ItineraryIndex
          interests={interests}
          trips={trips.map((t) => ({
            slug: t.slug,
            title: t.title,
            days: t.days,
            interest: t.interest,
            towns: t.towns.map((id) => getTown(id)?.name).filter(Boolean).join(", "),
            hero: t.hero,
            href: href(route.itinerary(t.slug)),
          }))}
        />
      </Section>
    </>
  );
}

export function ItineraryPage({ trip }: { trip: Itinerary }) {
  const town = getTown(trip.towns[0] ?? "") ?? undefined;
  const faqs = trip.paces.relaxed.faqs;
  return (
    <>
      <PageNav label={trip.title} trail={[bcCrumb(), { label: "Itineraries", href: href(route.itineraries()) }, { label: trip.title }]} />
      <HeroBlock layout="split" title={trip.title} lede={trip.paces.relaxed.name} photo={trip.hero} />
      <Section spacing="compact" divider>
        <ItineraryDetail paces={trip.paces} />
      </Section>
      {faqs.length ? (
        <Section ground="sunken">
          <FaqSection heading="Frequently asked questions" items={faqs} />
        </Section>
      ) : null}
      <BookingPath town={town ?? province()} />
    </>
  );
}
