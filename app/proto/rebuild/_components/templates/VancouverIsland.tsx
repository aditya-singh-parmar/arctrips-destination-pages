/* Vancouver Island and its five regions: Hermelie's design of 2026-12-04 (D-32) on the one design system (D-33),
   with the Discover Vancouver Island map (D-34) in place of the hand-drawn regions. The only version of these pages. */
import Link from "next/link";
import { Car, CalendarDays, ChevronRight, Clock, Compass, Mountain, Plane, Sparkles } from "lucide-react";
import { ArrowLink } from "../../../../../ds/components/Button";
import { DestinationCard, GuideRow, ListRow, PhotoStrip, Tile } from "../../../../../ds/components/Cards";
import { EmptyState, FactGrid, Faq, StayBand } from "../../../../../ds/components/Content";
import { SplitHero } from "../../../../../ds/components/Hero";
import { Breadcrumb } from "../../../../../ds/components/Navigation";
import { Block, Grid, Section, SectionHeader } from "../../../../../ds/components/Section";
import { SectionTabs } from "../../../../../ds/components/SectionTabs";
import { IslandMap } from "../../../../../ds/map/IslandMap";
import { islandPlaces } from "../../../../../ds/map/regions";
import type { Photo } from "../../../../../ds/cx";
import { cloudinary, getGuide, local, subregions } from "../../_lib/content";
import { tiles } from "../../_lib/experiences";
import type { Destination } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { href, route, staysIn } from "../../_lib/urls";
import PageNav from "../PageNav";
import { AERIAL, FAQS, SEASON_PHOTO, dest, guide, season, to, town, trip } from "./Province";

const GLANCE = [
  { icon: CalendarDays, term: "Best Time to Visit", value: "May to September for most outdoor activities" },
  { icon: Clock, term: "Suggested Stay", value: "3 to 5 days in one area or 7 to 14 days for a road trip" },
  { icon: Plane, term: "Getting Here", value: "Ferry, airplane or seaplane" },
  { icon: Car, term: "Getting Around", value: "A car is useful for exploring multiple areas" },
  { icon: Mountain, term: "Known For", value: "Rainforests, beaches, wildlife and coastal towns" },
  { icon: Sparkles, term: "Popular Activities", value: "Fishing, whale watching, hiking and surfing" },
];

/* The map's places that have a destination page here. Everything else on the map shows its card without a link. */
const PAGE_FOR: Record<string, string> = {
  "Campbell River": "campbell-river",
  Courtenay: "comox-valley",
  Comox: "comox-valley",
  Cumberland: "comox-valley",
  Tofino: "tofino",
  Ucluelet: "ucluelet",
  "Port Renfrew": "port-renfrew",
  Parksville: "parksville",
  "Qualicum Beach": "parksville",
  Nanaimo: "nanaimo",
  Chemainus: "chemainus",
  Duncan: "cowichan-valley",
  "Lake Cowichan": "cowichan-valley",
  Sidney: "sidney",
  Victoria: "victoria",
  Sooke: "sooke",
};

const VI_FEATURED: { id: string; title?: string; text: string; cta?: string }[] = [
  { id: "victoria", text: "History, gardens, whale watching and local food." },
  { id: "tofino", text: "Surfing, sandy beaches and ancient rainforests." },
  { id: "ucluelet", text: "Fishing, coastal trails and dramatic ocean views." },
  { id: "parksville", title: "Parksville & Qualicum Beach", text: "Sandy beaches, family activities and relaxing escapes.", cta: "Explore destination" },
  { id: "cowichan-valley", text: "Vineyards, local food and beautiful countryside." },
  { id: "campbell-river", text: "Salmon fishing, wildlife and marine adventures." },
];

/* Find Your Next Destination: her four groups, in her order. North has no destinations listed yet. */
const NEXT = ["south-vancouver-island", "west-coast", "central-vancouver-island", "north-central-vancouver-island"];

const VI_SEASONS: { name: string; months: string; text: string; slug: string; photo: Photo }[] = [
  { name: "Spring", months: "March to May", text: "Garden visits, migrating whales and quiet coastal trails.", slug: "vancouver-island-in-spring", photo: SEASON_PHOTO.Spring },
  { name: "Summer", months: "June to August", text: "Fishing, beaches, kayaking and outdoor adventures.", slug: "vancouver-island-in-summer", photo: local("/prototype/media/parksville/image11.jpg", "Wide sandy tidal flats at low tide stretching toward the mainland mountains") },
  { name: "Fall", months: "September to November", text: "Fall colors, salmon runs and local harvests.", slug: "vancouver-island-in-fall", photo: SEASON_PHOTO.Fall },
  { name: "Winter", months: "December to February", text: "Storm watching, skiing and cozy coastal escapes.", slug: "vancouver-island-in-winter", photo: local("/prototype/media/mount-washington/image1.jpg", "A chairlift climbing a snow-covered ridge with frosted trees under a blue sky") },
];

const VI_TABS = [
  { id: "overview", label: "Overview" },
  { id: "destinations", label: "Destinations" },
  { id: "things-to-do", label: "Things to Do" },
  { id: "itineraries", label: "Itineraries" },
  { id: "guides", label: "Travel Guides" },
];

export function VancouverIslandPage() {
  const vi = dest("vancouver-island");
  const strip = [
    { photo: town("victoria").hero!, caption: "Coastal cities" },
    { photo: cloudinary("guides/tofino/hiking/_category-1", "A rainforest trail near Tofino"), caption: "Ancient rainforests" },
    { photo: cloudinary("guides/tofino/whale-watching/_category-1", "A whale surfacing off the coast near Tofino"), caption: "Marine wildlife" },
  ];
  const trips = [
    { photo: cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"), meta: "7 days, West Coast", title: "Wild West Coast Journey", text: "Tofino & Ucluelet", href: trip("wild-west-coast-journey") },
    { photo: town("victoria").hero!, meta: "3 days, Victoria", title: "Discover Victoria", text: "City sights, wildlife and gardens" },
    { photo: town("saanich-oak-bay").hero!, meta: "6 days, Saanich Peninsula", title: "Between Land and Sea", text: "Coastal villages and countryside" },
    { photo: town("ucluelet").hero!, meta: "5 days, Ucluelet", title: "Wild Pacific Coast Escape", text: "Fishing, wildlife and coastal trails" },
  ];
  const guides = [
    { kind: "Destination guide", title: "Best Places to Visit on Vancouver Island", text: "Discover popular destinations and quieter communities.", photo: town("port-renfrew").hero! },
    { slug: "best-beaches-on-vancouver-island", kind: "Nature guide", title: "Best Beaches on Vancouver Island", text: "From long sandy beaches to quiet rocky coves." },
    { slug: "best-places-for-whale-watching-on-vancouver-island", kind: "Experience guide", title: "Best Places for Whale Watching on Vancouver Island", text: "Find out where and when to see whales." },
    { kind: "Outdoor guide", title: "Free Things to Do on Vancouver Island", text: "Explore beaches, forest trails and local attractions.", photo: cloudinary("guides/tofino/hiking/_category-1", "A rainforest trail near Tofino") },
    { slug: "storm-watching-on-vancouver-island", kind: "Seasonal guide", title: "Best Places for Storm Watching on Vancouver Island", text: "Discover the island's wild west coast in winter." },
  ];
  const moreBc: [Destination, string][] = [
    [town("whistler"), "Whistler"],
    [town("okanagan"), "Okanagan Valley"],
    [dest("kootenay-rockies"), "Kootenay Rockies"],
  ];
  const places = islandPlaces((name) => (PAGE_FOR[name] ? to(dest(PAGE_FOR[name])) : undefined));
  const getThere = guide("vancouver-to-vancouver-island-how-to-get-there");
  return (
    <>
      <SplitHero
        crumbs={<Breadcrumb items={trail(vi.id)} />}
        heading="Vancouver Island"
        lede="From wild coastlines to charming seaside communities"
        body="Explore ancient rainforests, sandy beaches, coastal towns and some of British Columbia's most remarkable wildlife. From the streets of Victoria to the rugged shores of Tofino, Vancouver Island offers something different around every corner."
        place="Canada's Pacific Coast"
        more={{ label: "Discover the island", href: "#overview" }}
        photo={AERIAL}
        below={<PhotoStrip items={strip} />}
      />
      <SectionTabs label="Vancouver Island" tabs={VI_TABS} />
      <Section id="overview">
        <div className="flex flex-col gap-16">
          <div className="flex flex-col gap-8">
            <SectionHeader heading="Vancouver Island at a Glance" align="start" />
            <FactGrid items={GLANCE} />
          </div>
          <div className="flex max-w-measure flex-col gap-4">
            <SectionHeader heading="Get to Know Vancouver Island" align="start" />
            <p className="text-body text-neutral-700">Vancouver Island is much larger than many first-time visitors expect. The southern part of the island is known for its historic cities and gardens, while the west coast is home to wild beaches and ancient rainforests. Farther north, you&apos;ll find mountain trails, quieter communities and remote wilderness.</p>
            <p className="text-body text-neutral-700">Each area offers a different experience, so where you go will depend on what you enjoy and how much time you have.</p>
            <p className="text-body text-neutral-700">The island is also home to many First Nations, whose cultures, histories and connections to the land and sea continue to shape the region.</p>
          </div>
        </div>
      </Section>
      <Block id="destinations" heading="Explore Vancouver Island by Region" lede="Five regions. Different landscapes. Endless places to discover." ground="sunken">
        <div className="flex flex-col gap-12">
          <IslandMap places={places} />
          <ul className="grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {subregions()
              .filter((r) => r.id !== "cowichan-valley")
              .map((r) => (
                <li key={r.id} className="flex flex-col items-start gap-2">
                  <h3 className="text-subheading text-neutral-900">{r.name}</h3>
                  <p className="text-body text-neutral-600">{r.summary}</p>
                  <ArrowLink href={to(r)}>{`Explore ${r.name}`}</ArrowLink>
                </li>
              ))}
          </ul>
        </div>
      </Block>
      <Block heading="Featured Vancouver Island Destinations" lede="Explore some of the island's best-known cities, towns and coastal communities." more={{ label: "View All Vancouver Island Destinations", href: href(route.destinationsHub()) }}>
        <Grid cols={2}>
          {VI_FEATURED.map((f) => {
            const d = dest(f.id);
            return (
              <li key={f.id}>
                <DestinationCard photo={d.hero!} title={f.title ?? d.name} text={f.text} href={to(d)} cta={f.cta} />
              </li>
            );
          })}
        </Grid>
      </Block>
      <Block heading="Find Your Next Destination" lede="Explore more cities, small towns and outdoor destinations across Vancouver Island." ground="sunken">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {NEXT.map((id) => {
            const r = dest(id);
            return (
              <section key={id} aria-labelledby={`next-${id}`} className="rounded-card bg-paper p-6 ring-1 ring-neutral-150 ring-inset">
                <h3 id={`next-${id}`} className="text-subheading text-neutral-900">
                  {r.name}
                </h3>
                <ul className="mt-2 flex flex-col">
                  {r.members!.map((m) => (
                    <li key={m.id} className="border-b border-neutral-150 last:border-0">
                      <Link href={to(dest(m.id))} className="group flex min-h-tap items-center justify-between gap-4 py-2 text-body text-neutral-800 hover:text-azure-700">
                        {m.label}
                        <ChevronRight aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-azure-600 transition-transform duration-200 ease-out-expo group-hover:translate-x-0.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </Block>
      <Block id="things-to-do" heading="Best Things to Do on Vancouver Island" lede="From ocean adventures to mountain trails, discover activities for every kind of traveler." more={{ label: "Explore All Experiences", href: href(route.experiences("vancouver-island")) }}>
        <Grid cols={3}>
          {tiles("vancouver-island").map((t) => (
            <li key={t.id}>
              <Tile photo={t.photo} title={t.name} meta={season(t)} text={t.experience?.dek} href={href(route.experience("vancouver-island", t.id))} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block id="itineraries" heading="Vancouver Island Road Trips & Itineraries" lede="Discover the island at your own pace with our suggested routes and day-by-day itineraries." ground="sunken" more={{ label: "View All Vancouver Island Itineraries", href: href(route.itineraries()) }}>
        <div className="flex flex-col gap-6">
          <DestinationCard photo={dest("cowichan-valley").hero!} meta="Featured itinerary, 7 days" title="The Vancouver Island Highlights Road Trip" text="Discover historic Victoria, the island's countryside, beautiful beaches and the wild west coast. Victoria, Cowichan Valley, Parksville, Tofino, Ucluelet." aspect="aspect-3/2 md:aspect-21/9" sizes="(min-width: 1024px) 1200px, 100vw" />
          <Grid cols={2}>
            {trips.map((i) => (
              <li key={i.title}>
                <DestinationCard photo={i.photo} meta={i.meta} title={i.title} text={i.text} href={i.href} cta="View itinerary" />
              </li>
            ))}
          </Grid>
        </div>
      </Block>
      <Block heading="Vancouver Island in Every Season" lede="Discover a different side of the island throughout the year." more={{ label: "Best Time to Visit Vancouver Island", href: guide("best-time-to-visit-vancouver-island")! }}>
        <Grid cols={4}>
          {VI_SEASONS.map((s) => (
            <li key={s.name}>
              <Tile photo={s.photo} title={s.name} meta={s.months} text={s.text} href={guide(s.slug)} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block heading="Getting to Vancouver Island" lede="Vancouver Island is accessible by ferry, plane and seaplane." ground="sunken">
        <div className="flex flex-col gap-12">
          <Grid cols={2}>
            <li>
              <DestinationCard photo={town("nanaimo").hero!} title="By Ferry" text="Connections from mainland BC and Washington State." href={getThere} cta="How to get there" />
            </li>
            <li>
              <DestinationCard photo={local("/prototype/media/victoria/image61.jpg", "A floatplane taking off from Victoria's harbor")} title="By Air" text="Regional airports and scenic seaplane flights." href={getThere} cta="How to get there" />
            </li>
          </Grid>
          <div className="flex max-w-3xl flex-col gap-4">
            <SectionHeader heading="Getting Around the Island" lede="A car is useful for exploring rural communities, beaches and provincial parks. Some destinations, such as Victoria and Sidney, are also easy to explore without one." level={3} align="start" />
            <ul className="flex flex-col border-t border-neutral-150">
              <ListRow title="How to Get to Vancouver Island" href={getThere!} />
              <ListRow title="Getting Around Vancouver Island" href={guide("how-to-get-around-vancouver-island")!} />
              <li className="flex min-h-tap items-center justify-between gap-4 py-3">
                <span className="text-body font-semibold text-neutral-900">Visiting Vancouver Island Without a Car</span>
                <span className="text-small text-neutral-600">Guide coming soon</span>
              </li>
            </ul>
          </div>
        </div>
      </Block>
      <Block id="guides" heading="Vancouver Island Travel Guides" lede="Local insights, useful information and inspiration for exploring the island." more={{ label: "Explore All Vancouver Island Travel Guides", href: href(route.guidesHub()) }}>
        <ul className="mx-auto flex w-full max-w-4xl flex-col">
          {guides.map((g) => (
            <GuideRow key={g.title} photo={g.slug ? getGuide(g.slug)!.hero : g.photo!} kind={g.kind} title={g.title} text={g.text} href={g.slug ? guide(g.slug) : undefined} />
          ))}
        </ul>
      </Block>
      <Faq items={FAQS["vancouver-island"]} schema />
      <StayBand heading="Find Your Vancouver Island Stay" lede="Discover oceanfront homes, cozy cabins and beautiful places to stay with ArcTrips Stays." photo={town("sooke").hero!} href={staysIn("vancouver-island")} />
      <Block heading="Explore More of British Columbia" more={{ label: "View All BC Destinations", href: href(route.destinationsHub()) }}>
        <Grid cols={3}>
          {moreBc.map(([d, label]) => (
            <li key={d.id}>
              <Tile photo={d.hero!} title={label} text={d.summary} href={to(d)} aspect="aspect-3/2" />
            </li>
          ))}
        </Grid>
      </Block>
    </>
  );
}

export function SubregionPage({ region }: { region: Destination }) {
  const members = region.members ?? [];
  const vi = dest("vancouver-island");
  return (
    <>
      <PageNav label={region.name} trail={trail(region.id)} />
      {region.hero ? (
        <SplitHero heading={region.name} lede={region.summary ?? ""} photo={region.hero} />
      ) : (
        <Section>
          <SectionHeader heading={region.name} lede={region.summary} level={1} align="start" />
        </Section>
      )}
      <Section className="border-t border-neutral-150">
        <div className="flex flex-col gap-8">
          <SectionHeader heading={`Destinations in ${region.name}`} align="start" />
          {members.length ? (
            <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 md:grid-cols-2">
              {members.map((m) => {
                const d = dest(m.id);
                return <ListRow key={m.id} photo={d.hero} title={m.label} text={d.summary} href={to(d)} />;
              })}
            </ul>
          ) : (
            <EmptyState icon={Compass} heading="Destination guides coming soon" body={`We are writing the guides for ${region.name}. The rest of the island is ready to explore now.`} action={{ label: "Explore Vancouver Island", href: to(vi) }} />
          )}
        </div>
      </Section>
      <StayBand heading="Looking for Somewhere to Stay?" lede="Discover vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={region.hero} href={staysIn("vancouver-island")} />
    </>
  );
}
