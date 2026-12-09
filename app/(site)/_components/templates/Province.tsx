/* British Columbia: Hermelie's province design of 2026-12-04, section for section and in her words (D-32), on
   the one design system (D-33). The only version of this page. */
import fs from "node:fs";
import path from "node:path";
import { BookOpen, Compass, MapPin } from "lucide-react";
import { DestinationCard, FeatureList, GuideRow, Tile } from "../../../../ds/components/Cards";
import { Faq, StayBand } from "../../../../ds/components/Content";
import { PhotoHero } from "../../../../ds/components/Hero";
import { Block, Grid } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { cloudinary, getDestination, getGuide, getItinerary, getTown, local } from "../../_lib/content";
import { tiles } from "../../_lib/experiences";
import type { Destination } from "../../_lib/model";
import { route, staysIn } from "../../_lib/urls";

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
  Winter: local("/prototype/media/whistler/image26.jpg", "A skier in powder beside snow-covered trees"),
};

/** The line a tile shows under an activity's name: what the experience file says first about when to go. */
export const season = (t: ReturnType<typeof tiles>[number]) => {
  const g = t.experience?.glance[0];
  return g ? `${g.term}: ${g.value}` : undefined;
};

const BC_REGIONS: { d: () => Destination; photo: () => Photo; text: string }[] = [
  { d: () => dest("vancouver-island"), photo: () => cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"), text: "Wild coastlines, ancient rainforests, seaside communities and marine wildlife." },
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

export function ProvincePage() {
  const inspiration = [
    { photo: cloudinary("guides/ucluelet/hiking/lighthouse-loop-1", "The Lighthouse Loop trail above the rocks at Ucluelet"), meta: "7 days, Tofino & Ucluelet", title: "Wild West Coast Journey", text: "Beaches, rainforests and coastal wildlife.", href: trip("wild-west-coast-journey") },
    { photo: town("victoria").hero!, meta: "1 day, Victoria", title: "Highlights of Victoria", text: "Historic streets, harbor walks and city sights.", href: trip("one-day-in-victoria") },
    { photo: town("squamish").hero!, meta: "3 days, Squamish to Whistler", title: "From Sea to Summit", text: "Travel along the scenic Sea to Sky Highway and discover waterfalls, mountain views, alpine lakes and outdoor adventures.", href: trip("three-days-from-squamish-to-whistler") },
    { photo: cloudinary("guides/tofino/storm-watching/_category-3", "Winter waves breaking on the rocks near Tofino"), meta: "4 days, Tofino", title: "Winter by the Pacific", text: "Experience Tofino in winter with dramatic ocean storms, quiet beaches, rainforest walks, local food and cozy oceanfront stays." },
  ];
  const guides = [
    { slug: "best-places-to-visit-in-british-columbia", kind: "Destination guide", title: "Best Places to Visit in British Columbia", text: "Discover coastal towns, mountain villages and beautiful natural landscapes." },
    { slug: "best-time-to-visit-vancouver-island", kind: "Seasonal guide", title: "Best Time to Visit Vancouver Island", text: "Find out what to expect during each season." },
    { slug: "where-to-stay-on-vancouver-island", kind: "Accommodation guide", title: "Where to Stay on Vancouver Island", text: "Explore the best areas to stay, from waterfront communities and beach towns to peaceful countryside retreats." },
    { slug: "best-places-for-whale-watching-on-vancouver-island", kind: "Experience guide", title: "Best Places for Whale Watching on Vancouver Island", text: "Discover the best whale watching spots, from Victoria and Sidney to Tofino, Ucluelet, Campbell River and Telegraph Cove. Learn when and where to see different whale species." },
    { slug: "top-20-ski-mountains-in-bc", kind: "Experience guide", title: "Top 20 Ski Mountains in BC", text: "Discover BC's best ski mountains, from world-famous resorts to quieter local favorites. Compare ski terrain, snow conditions, facilities and the best mountains for different skill levels." },
    { slug: "visiting-bc-without-a-car", kind: "Travel guide", title: "Exploring British Columbia Without a Car", text: "Learn how to travel around BC using ferries, buses, trains, shuttles and public transportation. Discover which destinations are easiest to explore without driving." },
  ];
  const seasons: [string, string, string][] = [
    ["Spring", "Gardens & wildlife", "best-places-to-visit-in-bc-in-spring"],
    ["Summer", "Beaches & adventures", "best-places-to-visit-in-bc-in-summer"],
    ["Fall", "Wine & fall colors", "best-places-to-visit-in-bc-in-fall"],
    ["Winter", "Skiing & storms", "best-places-to-visit-in-bc-in-winter"],
  ];
  return (
    <>
      <PhotoHero
        photo={cloudinary("guides/tofino/beaches/chesterman-beach-1", "Chesterman Beach from the air at sunrise, with Frank Island sitting between its two arms", 2400, 1350)}
        heading="Discover British Columbia"
        lede="Wild coastlines, beautiful lakes, mountain adventures and unforgettable experiences."
        primary={{ label: "Explore Destinations", href: "#regions" }}
        secondary={{ label: "Discover Experiences", href: route.experiences("bc") }}
      />
      <Block id="regions" heading="Explore British Columbia by Region" lede="From wild coastlines and lively cities to mountain villages, discover the different sides of British Columbia.">
        <Grid cols={2}>
          {BC_REGIONS.map((r) => (
            <li key={r.d().id}>
              <DestinationCard photo={r.photo()} title={r.d().name} text={r.text} href={to(r.d())} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block heading="Featured BC Destinations" lede="Discover some of the best places to visit in British Columbia, from wild Pacific beaches to sunny vineyards and historic coastal cities." ground="sunken" more={{ label: "View All Destinations", href: route.destinationsHub() }}>
        <Grid cols={2}>
          {BC_FEATURED.map(([id, text]) => (
            <li key={id}>
              <DestinationCard photo={town(id).hero!} title={town(id).name} text={text} href={to(town(id))} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block heading="What Do You Love to Do?" lede="Discover exciting activities and experiences across British Columbia." more={{ label: "Explore All Experiences", href: route.experiences("bc") }}>
        <Grid cols={3}>
          {tiles("bc").map((t) => (
            <li key={t.id}>
              <Tile photo={t.photo} title={t.name} meta={season(t)} text={t.experience?.dek} href={route.experience("bc", t.id)} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block heading="Find Inspiration for Your Next Trip" lede="Explore our suggested itineraries, from short city breaks to week-long coastal adventures." ground="sunken" more={{ label: "Explore All Itineraries", href: route.itineraries() }}>
        <Grid cols={2}>
          {inspiration.map((i) => (
            <li key={i.title}>
              <DestinationCard photo={i.photo} meta={i.meta} title={i.title} text={i.text} href={i.href} cta="View itinerary" />
            </li>
          ))}
        </Grid>
      </Block>
      <Block id="seasons" heading="Discover BC in Every Season" lede="There's something different to discover throughout the year.">
        <Grid cols={4}>
          {seasons.map(([name, text, slug]) => (
            <li key={name}>
              <Tile photo={SEASON_PHOTO[name]} title={name} text={text} href={guide(slug)} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block heading="BC Travel Guides & Inspiration" lede="Useful information, local insights and ideas for your next adventure." ground="sunken" more={{ label: "Explore All Travel Guides", href: route.guidesHub() }}>
        <ul className="mx-auto flex w-full max-w-4xl flex-col">
          {guides.map((g) => (
            <GuideRow key={g.slug} photo={getGuide(g.slug)!.hero} kind={g.kind} title={g.title} text={g.text} href={guide(g.slug)} />
          ))}
        </ul>
      </Block>
      <Block heading="Discover More of British Columbia">
        <FeatureList
          items={[
            { icon: MapPin, title: "Discover New Places", text: "Explore well-known destinations and quieter communities." },
            { icon: Compass, title: "Find Things to Do", text: "Discover activities that make each destination special." },
            { icon: BookOpen, title: "Explore at Your Own Pace", text: "Use our travel guides and itineraries for inspiration." },
          ]}
        />
      </Block>
      <Faq items={FAQS.bc} schema />
      <StayBand heading="Looking for Somewhere to Stay?" lede="Discover vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={town("sooke").hero!} href={staysIn("bc")} />
    </>
  );
}
