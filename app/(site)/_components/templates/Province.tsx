/* British Columbia: Herm's sections and words (D-32) in the living map design (D-50). */
import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import Link from "next/link";
import { StayBand } from "../../../../ds/components/Content";
import { DestinationCard } from "../../../../ds/components/Cards";
import { Grid, Section, SectionHeader } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { cloudinary, getDestination, getGuide, getItinerary, getTown, local } from "../../_lib/content";
import { tiles } from "../../_lib/experiences";
import type { Article, Destination, Itinerary } from "../../_lib/model";
import { STAYS_URL, route, staysIn } from "../../_lib/urls";
import { Actions, StayStrip } from "../Booking";
import { More, PhotoTiles, Questions, SeasonCards, TripCards, guideTile } from "../Parts";

export type Faq = { question: string; answer: string };
export const FAQS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "app/(site)/_data/faqs.json"), "utf8")) as Record<"bc" | "vancouver-island", Faq[]>;

export const town = (id: string) => getTown(id)!;
export const dest = (id: string) => getDestination(id)!;
export const to = (d: Destination) => route.destination(d);
export const guide = (slug: string) => {
  const g = getGuide(slug);
  return g ? route.article(g) : undefined;
};
export const trip = (slug: string) => (getItinerary(slug) ? route.itinerary(slug) : undefined);

export const AERIAL = cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino");

export const SEASON_PHOTO: Record<string, Photo> = {
  Spring: local("/prototype/media/victoria/image36.jpg", "A cherry tree in blossom beside a duck pond in Beacon Hill Park"),
  Summer: local("/prototype/media/whistler/image32.jpg", "A glassy turquoise lake with snowy peaks behind"),
  Fall: local("/prototype/media/comox-valley/image3.jpg", "Brooklyn Creek flowing beneath maples in autumn colors in Mack Laing Nature Park"),
  Winter: local("/prototype/media/whistler/image13.jpg", "Snowy lanes and lit lodges in Whistler village at dusk"),
};

const BC_REGIONS: { d: () => Destination; photo: () => Photo; text: string }[] = [
  { d: () => dest("vancouver-island"), photo: () => AERIAL, text: "Wild coastlines, ancient rainforests, seaside communities and marine wildlife." },
  { d: () => town("vancouver"), photo: () => town("vancouver").hero!, text: "Waterfront walks, city attractions, diverse food and nearby outdoor adventures." },
  { d: () => town("whistler"), photo: () => town("whistler").hero!, text: "Alpine lakes, mountain biking, skiing and year-round mountain adventures." },
  { d: () => dest("kootenay-rockies"), photo: () => dest("kootenay-rockies").hero!, text: "Mountain towns, natural hot springs, beautiful lakes and outdoor adventures." },
];

const BC_FEATURED: [string, string][] = [
  ["tofino", "Long sandy beaches, surfing, ancient rainforests and coastal wildlife."],
  ["ucluelet", "Fishing, coastal trails, marine wildlife and dramatic ocean views."],
  ["victoria", "Historic streets, beautiful gardens, whale watching and local food."],
  ["okanagan", "Sunny lakeside towns, vineyards, orchards and relaxing countryside escapes."],
];

const TRIPS = ["wild-west-coast-journey", "one-day-in-victoria", "three-days-from-squamish-to-whistler"];
const GUIDES = ["best-places-to-visit-in-british-columbia", "best-time-to-visit-vancouver-island", "where-to-stay-on-vancouver-island", "top-20-ski-mountains-in-bc", "visiting-bc-without-a-car", "how-to-plan-a-bc-trip-from-the-us", "renting-a-car-in-bc", "what-to-pack-for-a-bc-road-trip"];
const SEASONS: [string, string, string, string][] = [
  ["Spring", "March to May", "Gardens and wildlife", "best-places-to-visit-in-bc-in-spring"],
  ["Summer", "June to August", "Beaches and adventures", "best-places-to-visit-in-bc-in-summer"],
  ["Fall", "September to November", "Wine and fall colors", "best-places-to-visit-in-bc-in-fall"],
  ["Winter", "December to February", "Skiing and storms", "best-places-to-visit-in-bc-in-winter"],
];

export function ProvincePage() {
  const guides = GUIDES.map(getGuide).filter((g): g is Article => !!g), trips = TRIPS.map(getItinerary).filter((t): t is Itinerary => !!t);
  const whales = [{ title: "Best Places for Whale Watching on Vancouver Island", photo: tiles("vancouver-island")[0].article?.hero ?? tiles("vancouver-island")[0].photo, href: route.experience("vancouver-island", "whale-watching") }];
  return (
    <>
      <section className="lm-open mx-auto w-full max-w-wrap px-gutter">
        <div className="lm-intro">
          <h1 className="text-display">Discover British Columbia</h1>
          <p className="max-w-[44ch] text-body text-neutral-900">Wild coastlines, beautiful lakes, mountain adventures and unforgettable experiences.</p>
          <p className="max-w-[52ch] text-neutral-700">Start with a region. Each one opens onto its towns, with what to do there, when to go and where to stay.</p>
          <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Things to do", href: route.experiences("bc") }, { label: "Itineraries", href: route.itineraries() }]} />
        </div>
        <div className="lm-tiles lm-n4" id="regions">
          {BC_REGIONS.map((r, i) => (
            <Link key={r.d().id} href={to(r.d())} className="lm-tile">
              <Image src={r.photo().src} alt={r.photo().alt} fill sizes="(min-width: 1080px) 340px, 50vw" priority={i < 2} />
              <span>
                {r.d().name}
                <small className="max-sm:hidden">{r.text}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>
      <Section ground="sunken">
        <div className="mb-9">
          <SectionHeader heading="Featured destinations" lede="Some of the best places to visit in British Columbia, from wild Pacific beaches to sunny vineyards and historic coastal cities." align="start" />
        </div>
        <Grid cols={2}>
          {BC_FEATURED.map(([id, text]) => (
            <li key={id}>
              <DestinationCard photo={town(id).hero!} title={town(id).name} text={text} href={to(town(id))} />
            </li>
          ))}
        </Grid>
        <More href={route.destinationsHub()}>All destinations</More>
      </Section>
      <Section>
        <div className="mb-9">
          <SectionHeader heading="What do you love to do?" lede="Discover exciting activities and experiences across British Columbia." align="start" />
        </div>
        <PhotoTiles tall items={tiles("bc").map((t) => ({ title: t.name, meta: `Best ${t.when.replace("All year", "all year")}`, text: t.line, photo: t.photo, href: route.experience("bc", t.id) }))} />
        <div className="mt-10 [&>aside]:mb-0">
          <StayStrip town={dest("bc")} />
        </div>
      </Section>
      <Section id="seasons" ground="sunken">
        <div className="mb-9">
          <SectionHeader heading="British Columbia in every season" lede="Where to go, whatever month you have free." align="start" />
        </div>
        <SeasonCards cards={SEASONS.map(([name, months, text, slug]) => ({ name, months, text, photo: SEASON_PHOTO[name], href: guide(slug) }))} />
      </Section>
      <Section>
        <div className="mb-9">
          <SectionHeader heading="Find inspiration for your next trip" lede="Suggested itineraries, from short city breaks to week-long coastal adventures." align="start" />
        </div>
        <TripCards trips={trips} />
        <More href={route.itineraries()}>All itineraries</More>
      </Section>
      <Section className="border-t border-neutral-150">
        <div className="mb-9">
          <SectionHeader heading="Travel guides" lede="Useful information, local insights and ideas for your next adventure." align="start" />
        </div>
        <PhotoTiles items={[...guides.map(guideTile), ...whales]} />
        <More href={route.guidesHub()}>All travel guides</More>
      </Section>
      <Questions items={FAQS.bc} photo={local("/prototype/media/vancouver/image17.jpg", "A white and red lighthouse on a rocky point at the edge of the forest near Vancouver")} />
      <StayBand heading="Looking for somewhere to stay?" lede="Discover vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={town("sooke").hero!} href={staysIn("bc")} cta="Find a stay" />
    </>
  );
}
