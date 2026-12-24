/* British Columbia, the home page: the living map as on a town page (D-50, D-51), with Herm's regions, sections and
   words (D-32). The month opening, then the list with the map beside it, then the sections. */
import fs from "node:fs";
import path from "node:path";
import { ArrowLink } from "../../../../ds/components/Button";
import { StayBand } from "../../../../ds/components/Content";
import { Section, SectionHeader } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { Opening } from "../../../../ds/explore/Opening";
import { allTowns, cloudinary, getDestination, getGuide, getItinerary, getTown, local } from "../../_lib/content";
import { openingTiles, tiles } from "../../_lib/experiences";
import { crowdsOf, placeStops, townStop, type Leg } from "../../_lib/explore";
import type { Article, Destination, Itinerary } from "../../_lib/model";
import { STAYS_URL, route, staysIn } from "../../_lib/urls";
import { Around } from "../Around";
import { Actions } from "../Booking";
import { Beside, IconList, More, PhotoTiles, Questions, SeasonCards, TripCards, guideTile } from "../Parts";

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

/* The map's way through the province: Herm's regions and words (D-32), each with its towns or what to see there. */
const legs = (): Leg[] => [
  {
    id: "vancouver-island",
    tab: "Vancouver Island",
    name: "Vancouver Island",
    text: "Wild coastlines, ancient rainforests, seaside communities and marine wildlife.",
    stops: [
      townStop("tofino", "Long sandy beaches, surfing, ancient rainforests and coastal wildlife."),
      townStop("victoria", "Historic streets, beautiful gardens, whale watching and local food."),
      townStop("ucluelet", "Fishing, coastal trails, marine wildlife and dramatic ocean views."),
      townStop("campbell-river"),
      townStop("telegraph-cove"),
    ],
    of: ["tofino", "victoria"],
    photos: [cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"), local("/prototype/media/articles/f67573f3c1.webp", "Amphitrite Point Lighthouse from the air, on rocky cliffs beside the forest")],
    more: { label: "Explore Vancouver Island", href: to(dest("vancouver-island")) },
  },
  { id: "vancouver", tab: "Vancouver", name: "Vancouver", text: "Waterfront walks, city attractions, diverse food and nearby outdoor adventures.", stops: placeStops("vancouver", 4), of: ["vancouver"], more: { label: "Explore Vancouver", href: to(town("vancouver")) } },
  {
    id: "whistler",
    tab: "Whistler and Squamish",
    name: "Whistler and Squamish",
    text: "Alpine lakes, mountain biking, skiing and year-round mountain adventures.",
    stops: [townStop("whistler"), townStop("squamish")],
    of: ["whistler", "squamish"],
    max: 9.4,
    more: { label: "Explore the Mainland", href: to(dest("mainland")) },
  },
  { id: "okanagan", tab: "Okanagan", name: "Okanagan", text: "Sunny lakeside towns, vineyards, orchards and relaxing countryside escapes.", stops: placeStops("okanagan", 4), of: ["okanagan"], more: { label: "Explore the Okanagan", href: to(town("okanagan")) } },
  { id: "kootenay-rockies", tab: "Kootenay Rockies", name: "Kootenay Rockies", text: "Mountain towns, natural hot springs, beautiful lakes and outdoor adventures.", stops: [townStop("nelson"), ...placeStops("nelson", 3)], of: ["nelson"], max: 9.4, more: { label: "Explore the Kootenay Rockies", href: to(dest("kootenay-rockies")) } },
];

/* What a month is like, from Herm's seasons and questions for the province. */
const WINTER = "The season for skiing and snowboarding, and for storm watching on Vancouver Island's west coast.";
const SPRING = "Gardens are in bloom and whales are on the move along the coast.";
export const BC_SAYS = [WINTER, WINTER, "Skiing carries on in the mountains while gardens open and whales arrive on the coast.", SPRING, "Hiking, kayaking and wildlife watching all get going, along with the wineries.", "Good for sightseeing, hiking, wildlife and time on the water, before the busiest weeks.", "Usually the warmest and busiest weeks, for lakes, beaches and time on the water.", "Usually the warmest and busiest weeks, for lakes, beaches and time on the water.", "The wine harvest begins, and whale watching and kayaking are still running.", "Fall color, wine country and the last of the whale watching, with fewer people.", "Storm season begins on the west coast, with the quietest towns of the year.", WINTER];

const GLANCE = [
  { icon: "calendar", term: "Best time to visit", value: "May through September for sightseeing, hiking and wildlife; December through March for skiing" },
  { icon: "clock", term: "Suggested stay", value: "3 to 5 days in one area, or 7 to 10 days for a first visit" },
  { icon: "plane", term: "Getting here", value: "Vancouver is the main gateway" },
  { icon: "car", term: "Getting around", value: "A car for most regions; Vancouver, Victoria and Whistler are easy without one" },
];
const WAYS = [
  { icon: "ferry", term: "Ferries to Vancouver Island", value: "From Tsawwassen to Swartz Bay near Victoria or Duke Point in Nanaimo, and from Horseshoe Bay to Departure Bay in Nanaimo." },
  { icon: "car", term: "Driving", value: "The Sea to Sky Highway runs from Vancouver to Squamish and on to Whistler, about two to two and a half hours." },
  { icon: "plane", term: "Flying in", value: "Vancouver is the main gateway. On the island, Victoria International Airport is near Sidney, and floatplanes land in Victoria's harbor." },
];

const TRIPS = ["wild-west-coast-journey", "one-day-in-victoria", "three-days-from-squamish-to-whistler", "winter-by-the-pacific"];
const GUIDES = ["best-places-to-visit-in-british-columbia", "best-time-to-visit-vancouver-island", "where-to-stay-on-vancouver-island", "top-20-ski-mountains-in-bc", "visiting-bc-without-a-car", "how-to-plan-a-bc-trip-from-the-us", "renting-a-car-in-bc", "what-to-pack-for-a-bc-road-trip"];
const SEASONS: [string, string, string, string][] = [
  ["Spring", "March to May", "Gardens and wildlife", "best-places-to-visit-in-bc-in-spring"],
  ["Summer", "June to August", "Beaches and adventures", "best-places-to-visit-in-bc-in-summer"],
  ["Fall", "September to November", "Wine and fall colors", "best-places-to-visit-in-bc-in-fall"],
  ["Winter", "December to February", "Skiing and storms", "best-places-to-visit-in-bc-in-winter"],
];

export function ProvincePage() {
  const guides = GUIDES.map(getGuide).filter((g): g is Article => !!g), trips = TRIPS.map(getItinerary).filter((t): t is Itinerary => !!t);
  const whales = [{ title: "Whale Watching on Vancouver Island", photo: tiles("vancouver-island")[0].article?.hero ?? tiles("vancouver-island")[0].photo, href: route.experience("vancouver-island", "whale-watching") }];
  return (
    <>
      <Opening crowds={crowdsOf(allTowns())} says={BC_SAYS} tiles={openingTiles("bc")}>
        <h1 className="text-display">Discover British Columbia</h1>
        <p className="max-w-[44ch] text-body text-neutral-900">Wild coastlines, beautiful lakes, mountain adventures and unforgettable experiences.</p>
        <p className="max-w-[52ch] text-neutral-700">Start with a region. Each one opens onto its towns, with what to do there, when to go and where to stay.</p>
        <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Things to do", href: route.experiences("bc") }]} />
      </Opening>
      <Around id="regions" heading="Find your way around British Columbia" legs={legs()} stays={dest("bc")} where={{ label: "All destinations", href: route.destinationsHub() }} />
      <Section id="about" ground="sunken">
        <Beside photos={[local("/prototype/media/vancouver/image4.jpg", "A round moon gate frames a pavilion and pond in the Chinese garden"), local("/prototype/media/whistler/image22.jpg", "Two paddleboarders on a calm mountain lake"), AERIAL, local("/prototype/media/okanagan/image9.jpg", "Skaha Lake from a hillside, with hills on the far shore")]}>
          <SectionHeader heading="Get to know British Columbia" align="start" />
          <div className="flex flex-col gap-4 text-neutral-700">
            <p>Vancouver and Victoria are great for city attractions, local food and waterfront walks. Tofino and Ucluelet are known for their rugged coastlines, beaches and marine wildlife.</p>
            <p>Whistler and the Kootenay Rockies are popular for mountain adventures, while the Okanagan is famous for its wineries, orchards and beautiful lakes.</p>
            <p>British Columbia is a large province, so consider driving distances, ferry crossings and travel time between destinations.</p>
          </div>
          <div>
            <h3 className="mb-4 text-subheading">British Columbia at a glance</h3>
            <IconList items={GLANCE} />
          </div>
        </Beside>
      </Section>
      <Section id="things-to-do">
        <div className="mb-9">
          <SectionHeader heading="What do you love to do?" lede="Discover exciting activities and experiences across British Columbia." align="start" />
        </div>
        <PhotoTiles tall items={tiles("bc").map((t) => ({ title: t.name, meta: `Best ${t.when.replace("All year", "all year")}`, text: t.line, photo: t.article?.hero ?? t.photo, href: route.experience("bc", t.id) }))} />
      </Section>
      <Section id="seasons" ground="sunken">
        <div className="mb-9">
          <SectionHeader heading="British Columbia in every season" lede="Where to go, whatever month you have free." align="start" />
        </div>
        <SeasonCards cards={SEASONS.map(([name, months, text, slug]) => ({ name, months, text, photo: SEASON_PHOTO[name], href: guide(slug) }))} />
      </Section>
      <Section id="getting-there" className="pt-section">
        <Beside photos={[local("/prototype/media/victoria/image61.jpg", "A floatplane taking off from Victoria's harbor")]}>
          <SectionHeader heading="Getting to British Columbia, and around it" align="start" />
          <IconList items={WAYS} />
          <ul className="flex flex-col gap-1">
            {[["visiting-bc-without-a-car", "Exploring BC without a car"], ["renting-a-car-in-bc", "Renting a car in BC"], ["vancouver-to-vancouver-island-how-to-get-there", "Getting from Vancouver to Vancouver Island"]].map(([s, t]) => (
              <li key={s}>
                <ArrowLink href={guide(s)!} className="min-h-tap">{t}</ArrowLink>
              </li>
            ))}
          </ul>
        </Beside>
      </Section>
      <Section id="itineraries" ground="sunken">
        <div className="mb-9">
          <SectionHeader heading="Find inspiration for your next trip" lede="Suggested itineraries, from short city breaks to week-long coastal adventures." align="start" />
        </div>
        <TripCards trips={trips} />
        <More href={route.itineraries()}>All itineraries</More>
      </Section>
      <Section id="guides">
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
