/* Vancouver Island: the living map in its frame with every town beside it (Sam), then the island's experiences,
   itineraries, seasons, getting there, guides and questions (Herm's sections and copy). */
import { ArrowLink } from "../../../../ds/components/Button";
import { DestinationCard } from "../../../../ds/components/Cards";
import { StayBand } from "../../../../ds/components/Content";
import { Grid, Section, SectionHeader } from "../../../../ds/components/Section";
import { SectionTabs } from "../../../../ds/components/SectionTabs";
import { IslandFrame } from "../../../../ds/explore/IslandFrame";
import { Opening } from "../../../../ds/explore/Opening";
import { MONTHS } from "../../../../ds/explore/span";
import { getGuide, getItinerary, local, townsIn } from "../../_lib/content";
import { openingTiles, tiles } from "../../_lib/experiences";
import { crowdsOf } from "../../_lib/explore";
import { ISLAND_BOX, islandFrame } from "../../_lib/island";
import type { Article, Itinerary } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { route, staysIn } from "../../_lib/urls";
import { Actions, StayStrip, stay } from "../Booking";
import { Crumbs } from "../PageNav";
import { Beside, IconList, More, PhotoTiles, Questions, SeasonCards, TripCards, guideTile } from "../Parts";
import { AERIAL, FAQS, SEASON_PHOTO, dest, guide, town } from "./Province";

const GLANCE = [
  { icon: "calendar", term: "Best time to visit", value: "May to September for most outdoor activities" },
  { icon: "clock", term: "Suggested stay", value: "3 to 5 days in one area or 7 to 14 days for a road trip" },
  { icon: "plane", term: "Getting here", value: "Ferry, airplane or seaplane" },
  { icon: "car", term: "Getting around", value: "A car is useful for exploring multiple areas" },
  { icon: "star", term: "Known for", value: "Rainforests, beaches, wildlife and coastal towns" },
];

const SEASONS = [
  { name: "Spring", months: "March to May", text: "Garden visits, migrating whales and quiet coastal trails.", slug: "vancouver-island-in-spring", photo: SEASON_PHOTO.Spring },
  { name: "Summer", months: "June to August", text: "Fishing, beaches, kayaking and outdoor adventures.", slug: "vancouver-island-in-summer", photo: local("/prototype/media/parksville/image11.jpg", "Wide sandy tidal flats at low tide stretching toward the mainland mountains") },
  { name: "Fall", months: "September to November", text: "Fall colors, salmon runs and local harvests.", slug: "vancouver-island-in-fall", photo: SEASON_PHOTO.Fall },
  { name: "Winter", months: "December to February", text: "Storm watching, skiing and cozy coastal escapes.", slug: "vancouver-island-in-winter", photo: local("/prototype/media/articles/55a5796b91.webp", "White surf crashing on dark headlands below misty evergreens") },
];

/* A month in the words of its season. */
export const ISLAND_SAYS = MONTHS.map((_, i) => SEASONS[Math.floor(((i + 10) % 12) / 3)].text);

/* Herm's five itineraries and guides for this page, in order. */
const TRIPS = ["7-day-family-road-trip-around-vancouver-island", "wild-west-coast-journey", "three-days-in-victoria-and-the-cowichan-valley", "five-day-ucluelet-fishing-adventure", "ten-days-from-victoria-to-ucluelet"];
const GUIDES = ["best-places-to-visit-on-vancouver-island", "best-beaches-on-vancouver-island", "pacific-rim-whale-festival", "where-to-stay-on-vancouver-island", "best-scenic-drives-on-vancouver-island"];

const TABS = [
  { id: "map", label: "Map" },
  { id: "about", label: "About" },
  { id: "things-to-do", label: "Things to do" },
  { id: "itineraries", label: "Itineraries" },
  { id: "when", label: "Seasons" },
  { id: "getting-there", label: "Getting there" },
  { id: "guides", label: "Travel guides" },
  { id: "questions", label: "Questions" },
];

export function VancouverIslandPage() {
  const vi = dest("vancouver-island"), frame = islandFrame();
  const trips = TRIPS.map(getItinerary).filter((t): t is Itinerary => !!t), [lead, ...others] = trips;
  const guides = GUIDES.map(getGuide).filter((g): g is Article => !!g);
  const more = [town("whistler"), town("okanagan"), dest("kootenay-rockies")];
  return (
    <>
      <Crumbs items={trail(vi.id)} />
      <Opening crowds={crowdsOf(townsIn(vi.id))} says={ISLAND_SAYS} tiles={openingTiles("vancouver-island")}>
        <h1 className="text-display">Vancouver Island</h1>
        <p className="max-w-[44ch] text-body text-neutral-900">Wild coastlines, ancient rainforests and seaside towns.</p>
        <Actions items={[stay(vi), { label: "Things to do", href: "#things-to-do" }]} />
      </Opening>
      <SectionTabs label="Vancouver Island" tabs={TABS} />
      <Section id="map" className="pt-7">
        <div className="grid gap-3 pb-6">
          <h2 className="text-heading">Find your way around Vancouver Island</h2>
          <p className="max-w-lede text-neutral-600">Choose a region on the map, or a town from the list.</p>
        </div>
        <IslandFrame {...frame} island={ISLAND_BOX} />
      </Section>
      <Section id="about" ground="sunken">
        <Beside photos={[AERIAL, local("/prototype/media/articles/02227f1423.webp", "A curved boardwalk through a tunnel of mossy evergreens and ferns"), town("victoria").hero!, local("/prototype/media/articles/f67573f3c1.webp", "Amphitrite Point Lighthouse from the air, on rocky cliffs beside the forest")]}>
          <SectionHeader heading="Get to know Vancouver Island" align="start" />
          <div className="flex flex-col gap-4 text-neutral-700">
            <p>Explore ancient rainforests, sandy beaches, coastal towns and some of British Columbia&apos;s most remarkable wildlife. From the streets of Victoria to the rugged shores of Tofino, Vancouver Island offers something different around every corner.</p>
            <p>Vancouver Island is much larger than many first-time visitors expect. The southern part of the island is known for its historic cities and gardens, while the west coast is home to wild beaches and ancient rainforests. Farther north, you&apos;ll find mountain trails, quieter communities and remote wilderness.</p>
            <p>Each area offers a different experience, so where you go will depend on what you enjoy and how much time you have.</p>
            <p>The island is also home to many First Nations, whose cultures, histories and connections to the land and sea continue to shape the region.</p>
          </div>
          <div>
            <h3 className="mb-4 text-subheading">Vancouver Island at a glance</h3>
            <IconList items={GLANCE} />
          </div>
        </Beside>
      </Section>
      <Section id="things-to-do">
        <div className="mb-9">
          <SectionHeader heading="Best things to do on Vancouver Island" lede="From ocean adventures to mountain trails, discover activities for every kind of traveler." align="start" />
        </div>
        <PhotoTiles tall items={tiles("vancouver-island").map((t) => ({ title: t.name, meta: `Best ${t.when.replace("All year", "all year")}`, text: t.line, photo: t.article?.hero ?? t.photo, href: route.experience("vancouver-island", t.id) }))} />
        <div className="mt-10">
          <StayStrip town={vi} />
        </div>
      </Section>
      <Section id="itineraries" ground="sunken">
        <div className="mb-9">
          <SectionHeader heading="Road trips and itineraries" lede="Discover the island at your own pace with our suggested routes and day-by-day itineraries." align="start" />
        </div>
        <div className="flex flex-col gap-10">
          {lead ? <DestinationCard photo={lead.hero} meta={`Featured, ${lead.days} days`} title={lead.title} text={first(lead.paces.relaxed.intro[0] ?? "")} href={route.itinerary(lead.slug)} cta="Read the itinerary" aspect="aspect-3/2 md:aspect-5/2" sizes="(min-width: 1024px) 1120px, 100vw" /> : null}
          <TripCards trips={others} titles />
        </div>
        <More href={route.itineraries()}>All itineraries</More>
      </Section>
      <Section id="when">
        <div className="mb-9">
          <SectionHeader heading="Vancouver Island in every season" lede="Discover a different side of the island throughout the year." align="start" />
        </div>
        <SeasonCards cards={SEASONS.map((s) => ({ ...s, href: guide(s.slug) }))} />
        <More href={guide("best-time-to-visit-vancouver-island")!}>Best time to visit Vancouver Island</More>
      </Section>
      <Section id="getting-there" ground="sunken">
        <Beside photos={[local("/prototype/media/victoria/image61.jpg", "A floatplane taking off from Victoria's harbor")]}>
          <SectionHeader heading="Getting to Vancouver Island" lede="Vancouver Island is accessible by ferry, plane and seaplane." align="start" />
          <IconList
            items={[
              { icon: "ferry", term: "By ferry", value: "Connections from mainland BC and Washington State." },
              { icon: "plane", term: "By air", value: "Regional airports and scenic seaplane flights." },
              { icon: "car", term: "Getting around", value: "A car is useful for exploring rural communities, beaches and provincial parks. Some destinations, such as Victoria and Sidney, are also easy to explore without one." },
            ]}
          />
          <ul className="flex flex-col gap-1">
            {["vancouver-to-vancouver-island-how-to-get-there", "vancouver-island-ferry-guide", "how-to-get-around-vancouver-island"].map((s) =>
              getGuide(s) ? (
                <li key={s}>
                  <ArrowLink href={guide(s)!} className="min-h-tap">{getGuide(s)!.title.split(":")[0]}</ArrowLink>
                </li>
              ) : null,
            )}
          </ul>
        </Beside>
      </Section>
      <Section id="guides">
        <div className="mb-9">
          <SectionHeader heading="Vancouver Island travel guides" lede="Local insights, useful information and inspiration for exploring the island." align="start" />
        </div>
        <PhotoTiles items={guides.map(guideTile)} />
        <More href={`${route.guidesHub()}#vancouver-island`}>All Vancouver Island travel guides</More>
      </Section>
      <Questions items={FAQS["vancouver-island"]} photo={town("sidney").hero} />
      <Section>
        <div className="mb-9">
          <SectionHeader heading="Explore more of British Columbia" align="start" />
        </div>
        <Grid cols={3}>
          {more.map((d) => (
            <li key={d.id}>
              <DestinationCard photo={d.hero!} title={d.name} text={d.summary} href={route.destination(d)} />
            </li>
          ))}
        </Grid>
      </Section>
      <StayBand heading="Find your Vancouver Island stay" lede="Discover oceanfront homes, cozy cabins and beautiful places to stay with ArcTrips Stays." photo={town("sooke").hero!} href={staysIn("vancouver-island")} cta="Find a stay" />
    </>
  );
}

const first = (t: string) => /^.*?[.!?](?=\s|$)/.exec(t)?.[0] ?? t;
