/* Version 2 of the province and Vancouver Island pages, and the island's subregion pages: Hermelie's designs of
   2026-12-04, section for section and in her words (D-32). Version 1 stays where it was. */
import Image from "next/image";
import Link from "next/link";
import { BookOpen, CalendarDays, Car, ChevronRight, Clock, Compass, MapPin, Mountain, Plane, Sparkles, type LucideIcon } from "lucide-react";
import { ArrowLink, Button } from "@arctrips/ui/buttons-and-links";
import { EmptyState } from "@arctrips/ui/feedback-and-status";
import { Section } from "@arctrips/ui/layout-and-surfaces";
import { SectionIntro } from "@arctrips/ui/typography";
import type { BreadcrumbItem } from "@arctrips/ui/navigation";
import type { Photo } from "@arctrips/ui/lib/types";
import fs from "node:fs";
import path from "node:path";
import { cloudinary, getDestination, getGuide, getItinerary, getTown, local, subregions } from "../../_lib/content";
import { tiles } from "../../_lib/experiences";
import type { Destination } from "../../_lib/model";
import { href, route, staysIn } from "../../_lib/urls";
import PageNav from "../PageNav";
import SectionTabs from "../SectionTabs";
import { RowLink } from "../Cards";
import { Block, ExploreCard, Faqs, GuideRow, StayBand, Tile, stuckRow } from "../v2/Blocks";

type Faq = { question: string; answer: string };
const FAQS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "app/proto/rebuild/_data/v2-faqs.json"), "utf8")) as Record<"bc" | "vancouver-island", Faq[]>;

const town = (id: string) => getTown(id)!;
const dest = (id: string) => getDestination(id)!;
const to = (d: Destination) => href(route.destination(d));
const guide = (slug: string) => {
  const g = getGuide(slug);
  return g ? href(route.article(g)) : undefined;
};
const trip = (slug: string) => (getItinerary(slug) ? href(route.itinerary(slug)) : undefined);
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

const AERIAL = cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino");
const STAY_PHOTO = cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "");

/** British Columbia, then Vancouver Island, then the page: the v2 pages link to each other, not to version 1. */
export function v2Trail(tail: BreadcrumbItem[], island = false): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ label: "British Columbia", href: href(route.homeV2()) }];
  if (island) items.push({ label: "Vancouver Island", href: href(route.vancouverIslandV2()) });
  const all = [...items, ...tail];
  const last = all[all.length - 1];
  return [...all.slice(0, -1), { label: last.label }];
}

function Grid({ cols, children }: { cols: string; children: React.ReactNode }) {
  return <ul className={`grid grid-cols-1 gap-6 ${cols}`}>{children}</ul>;
}

/* ── British Columbia ─────────────────────────────────────────────────────── */

const BC_REGIONS: { d: () => Destination; photo: () => Photo; text: string; href: () => string }[] = [
  { d: () => dest("vancouver-island"), photo: () => cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"), text: "Wild coastlines, ancient rainforests, seaside communities and marine wildlife.", href: () => href(route.vancouverIslandV2()) },
  { d: () => town("vancouver"), photo: () => town("vancouver").hero!, text: "Waterfront walks, city attractions, diverse food and nearby outdoor adventures.", href: () => to(town("vancouver")) },
  { d: () => town("whistler"), photo: () => town("whistler").hero!, text: "Alpine lakes, mountain biking, skiing and year-round mountain adventures.", href: () => to(town("whistler")) },
  { d: () => dest("kootenay-rockies"), photo: () => dest("kootenay-rockies").hero!, text: "Mountain towns, natural hot springs, beautiful lakes and outdoor adventures.", href: () => to(dest("kootenay-rockies")) },
];

const BC_FEATURED: [string, string][] = [
  ["tofino", "Long sandy beaches, surfing, ancient rainforests and coastal wildlife."],
  ["ucluelet", "Fishing, coastal trails, marine wildlife and dramatic ocean views."],
  ["victoria", "Historic streets, beautiful gardens, whale watching and local food."],
  ["okanagan", "Sunny lakeside towns, vineyards, orchards and relaxing countryside escapes."],
];

const SEASON_PHOTO: Record<string, Photo> = {
  Spring: local("/prototype/media/victoria/image36.jpg", "A cherry tree in blossom beside a duck pond in Beacon Hill Park"),
  Summer: local("/prototype/media/whistler/image32.jpg", "A glassy turquoise lake with snowy peaks behind"),
  Fall: local("/prototype/media/comox-valley/image3.jpg", "Brooklyn Creek flowing beneath maples in autumn colors in Mack Laing Nature Park"),
  Winter: local("/prototype/media/whistler/image26.jpg", "A skier in powder beside snow-covered trees"),
};

function Discover() {
  const props: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: MapPin, title: "Discover New Places", text: "Explore well-known destinations and quieter communities." },
    { icon: Compass, title: "Find Things to Do", text: "Discover activities that make each destination special." },
    { icon: BookOpen, title: "Explore at Your Own Pace", text: "Use our travel guides and itineraries for inspiration." },
  ];
  return (
    <Section>
      <div className="flex flex-col gap-10">
        <SectionIntro heading="Discover More of British Columbia" align="center" />
        <ul className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {props.map((p) => (
            <li key={p.title} className="flex flex-col items-center gap-3 text-center">
              <span aria-hidden className="flex size-12 items-center justify-center rounded-control bg-azure-100 text-azure-700">
                <p.icon size={24} strokeWidth={2} />
              </span>
              <h3 className="text-panel text-neutral-900">{p.title}</h3>
              <p className="max-w-xs text-body text-neutral-600">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function ProvinceV2() {
  const bcTiles = tiles("bc");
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
      <div className="relative aspect-4/3 w-full bg-neutral-100 sm:aspect-video lg:aspect-21/9">
        <Image src={AERIAL.src} alt={AERIAL.alt} fill priority sizes="100vw" className="object-cover" />
      </div>
      <Section ground="navy" spacing="compact">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <h1 className="text-section text-paper">Discover British Columbia</h1>
          <p className="max-w-lede text-body text-paper/80">Wild coastlines, beautiful lakes, mountain adventures and unforgettable experiences.</p>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Button href="#regions" variant="onNavy" size="lg">
              Explore Destinations
            </Button>
            <Button href={href(route.experiences("bc"))} variant="onMedia" size="lg">
              Discover Experiences
            </Button>
          </div>
        </div>
      </Section>
      <Block id="regions" heading="Explore British Columbia by Region" lede="From wild coastlines and lively cities to mountain villages, discover the different sides of British Columbia.">
        <Grid cols="md:grid-cols-2">
          {BC_REGIONS.map((r) => (
            <li key={r.d().id}>
              <ExploreCard photo={r.photo()} title={r.d().name} text={r.text} href={r.href()} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block heading="Featured BC Destinations" lede="Discover some of the best places to visit in British Columbia, from wild Pacific beaches to sunny vineyards and historic coastal cities." ground="sunken" more={{ label: "View All Destinations", href: href(route.destinationsHub()) }}>
        <Grid cols="md:grid-cols-2">
          {BC_FEATURED.map(([id, text]) => (
            <li key={id}>
              <ExploreCard photo={town(id).hero!} title={town(id).name} text={text} href={to(town(id))} />
            </li>
          ))}
        </Grid>
      </Block>
      <Block heading="What Do You Love to Do?" lede="Discover exciting activities and experiences across British Columbia." more={{ label: "Explore All Experiences", href: href(route.experiences("bc")) }}>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6">
          {bcTiles.map((t) => (
            <li key={t.id}>
              <Tile photo={t.photo} title={t.name} href={href(route.experience("bc", t.id))} />
            </li>
          ))}
        </ul>
      </Block>
      <Block heading="Find Inspiration for Your Next Trip" lede="Explore our suggested itineraries, from short city breaks to week-long coastal adventures." ground="sunken" more={{ label: "Explore All Itineraries", href: href(route.itineraries()) }}>
        <Grid cols="md:grid-cols-2">
          {inspiration.map((i) => (
            <li key={i.title}>
              <ExploreCard photo={i.photo} meta={i.meta} title={i.title} text={i.text} href={i.href} cta="View itinerary" />
            </li>
          ))}
        </Grid>
      </Block>
      <Block id="seasons" heading="Discover BC in Every Season" lede="There's something different to discover throughout the year.">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 md:gap-x-6">
          {seasons.map(([name, text, slug]) => (
            <li key={name}>
              <Tile photo={SEASON_PHOTO[name]} title={name} text={text} href={guide(slug)!} aspect="aspect-4/5" />
            </li>
          ))}
        </ul>
      </Block>
      <Block heading="BC Travel Guides & Inspiration" lede="Useful information, local insights and ideas for your next adventure." ground="sunken" more={{ label: "Explore All Travel Guides", href: href(route.guidesHub()) }}>
        <ul className="mx-auto flex w-full max-w-4xl flex-col">
          {guides.map((g) => (
            <GuideRow key={g.slug} photo={getGuide(g.slug)!.hero} kind={g.kind} title={g.title} text={g.text} href={guide(g.slug)} />
          ))}
        </ul>
      </Block>
      <Discover />
      <Faqs items={FAQS.bc} />
      <StayBand heading="Looking for Somewhere to Stay?" lede="Discover vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={town("sooke").hero!} href={staysIn("bc")} />
    </>
  );
}

/* ── Vancouver Island ─────────────────────────────────────────────────────── */

const GLANCE: { icon: LucideIcon; term: string; value: string }[] = [
  { icon: CalendarDays, term: "Best Time to Visit", value: "May to September for most outdoor activities" },
  { icon: Clock, term: "Suggested Stay", value: "3 to 5 days in one area or 7 to 14 days for a road trip" },
  { icon: Plane, term: "Getting Here", value: "Ferry, airplane or seaplane" },
  { icon: Car, term: "Getting Around", value: "A car is useful for exploring multiple areas" },
  { icon: Mountain, term: "Known For", value: "Rainforests, beaches, wildlife and coastal towns" },
  { icon: Sparkles, term: "Popular Activities", value: "Fishing, whale watching, hiking and surfing" },
];

export function Glance({ heading, items }: { heading: string; items: { icon: LucideIcon; term: string; value: string }[] }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionIntro heading={heading} />
      <dl className="grid grid-cols-1 gap-x-12 gap-y-6 sm:grid-cols-2">
        {items.map((g) => (
          <div key={g.term} className="flex gap-3">
            <g.icon aria-hidden size={20} strokeWidth={2} className="mt-0.5 shrink-0 text-azure-600" />
            <div className="flex flex-col gap-0.5">
              <dt className="text-body font-semibold text-neutral-900">{g.term}</dt>
              <dd className="text-body text-neutral-600">{g.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* Her map of the five regions, drawn as plain shapes: north at the top, the south tip at the bottom right. */
const MAP: { id: string; d: string; fill: string; label: [number, number, ...string[]]; dark?: boolean }[] = [
  { id: "north-vancouver-island", d: "M20 50 L95 20 L170 60 L140 130 L70 125 Z", fill: "fill-azure-100", label: [92, 82, "North"] },
  { id: "north-central-vancouver-island", d: "M140 130 L170 60 L235 120 L225 215 L170 200 Z", fill: "fill-azure-300", label: [196, 150, "North", "Central"] },
  { id: "west-coast", d: "M70 125 L140 130 L170 200 L225 215 L300 330 L270 380 L190 330 L90 210 Z", fill: "fill-azure-600", label: [178, 262, "West", "Coast"], dark: true },
  { id: "central-vancouver-island", d: "M225 215 L235 120 L290 210 L340 300 L300 330 Z", fill: "fill-azure-400", label: [282, 262, "Central"], dark: true },
  { id: "south-vancouver-island", d: "M300 330 L340 300 L365 345 L340 400 L270 380 Z", fill: "fill-navy", label: [320, 360, "South"], dark: true },
];

function IslandMap() {
  return (
    <svg viewBox="0 0 400 430" role="img" aria-label="Map of Vancouver Island's five regions" className="h-auto w-full max-w-md">
      <rect width="400" height="430" className="fill-neutral-50" />
      {MAP.map((m) => (
        <Link key={m.id} href={to(dest(m.id))} aria-label={dest(m.id).name}>
          <path d={m.d} className={`${m.fill} stroke-paper transition-opacity duration-150 ease-arc hover:opacity-80`} strokeWidth={3} strokeLinejoin="round" />
          <text x={m.label[0]} y={m.label[1]} textAnchor="middle" fontSize={13} fontWeight={600} className={`pointer-events-none ${m.dark ? "fill-paper" : "fill-navy"}`}>
            {(m.label.slice(2) as string[]).map((line, i) => (
              <tspan key={line} x={m.label[0]} dy={i ? 15 : 0}>
                {line}
              </tspan>
            ))}
          </text>
        </Link>
      ))}
      <text x="40" y="380" fontSize={13} className="pointer-events-none fill-neutral-600">
        Pacific Ocean
      </text>
    </svg>
  );
}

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
  { id: "destinations", label: "Destinations" },
  { id: "things-to-do", label: "Things to Do" },
  { id: "itineraries", label: "Itineraries" },
  { id: "guides", label: "Travel Guides" },
];

export function VancouverIslandV2() {
  const vi = dest("vancouver-island");
  const strip: [Photo, string][] = [
    [town("victoria").hero!, "Coastal cities"],
    [cloudinary("guides/tofino/hiking/_category-1", "A rainforest trail near Tofino"), "Ancient rainforests"],
    [cloudinary("guides/tofino/whale-watching/_category-1", "A whale surfacing off the coast near Tofino"), "Marine wildlife"],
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
  return (
    <>
      <PageNav label="Vancouver Island" trail={v2Trail([{ label: "Vancouver Island" }])} />
      <Section spacing="hero">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <h1 className="text-display text-neutral-900">Vancouver Island</h1>
            <p className="text-panel text-azure-800">From wild coastlines to charming seaside communities</p>
            <p className="max-w-lede text-body text-neutral-600">
              Explore ancient rainforests, sandy beaches, coastal towns and some of British Columbia&apos;s most remarkable wildlife. From the streets of Victoria to the rugged shores of Tofino, Vancouver Island offers something different around every corner.
            </p>
            <p className="inline-flex items-center gap-2 text-body text-neutral-600">
              <MapPin aria-hidden size={18} strokeWidth={2} className="text-azure-600" />
              Canada&apos;s Pacific Coast
            </p>
            <div>
              <ArrowLink href="#overview">Discover the island</ArrowLink>
            </div>
          </div>
          <div className="relative aspect-4/5 overflow-hidden rounded-card bg-neutral-100 shadow-media">
            <Image src={AERIAL.src} alt={AERIAL.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
        <ul className="mt-10 grid grid-cols-3 gap-3 md:gap-6">
          {strip.map(([p, label]) => (
            <li key={label} className="flex flex-col gap-2">
              <div className="relative aspect-3/2 overflow-hidden rounded-card bg-neutral-100">
                <Image src={p.src} alt={p.alt} fill sizes="33vw" className="object-cover" />
              </div>
              <p className="text-body text-neutral-600">{label}</p>
            </li>
          ))}
        </ul>
      </Section>
      <div className={stuckRow}>
        <div className="mx-auto max-w-wrap px-4 md:px-8">
          <SectionTabs label="Vancouver Island" sections={VI_TABS} />
        </div>
      </div>
      <Section id="overview" className="scroll-mt-48">
        <div className="flex flex-col gap-16">
          <Glance heading="Vancouver Island at a Glance" items={GLANCE} />
          <div className="flex max-w-3xl flex-col gap-4">
            <SectionIntro heading="Get to Know Vancouver Island" />
            <p className="text-body text-neutral-700">Vancouver Island is much larger than many first-time visitors expect. The southern part of the island is known for its historic cities and gardens, while the west coast is home to wild beaches and ancient rainforests. Farther north, you&apos;ll find mountain trails, quieter communities and remote wilderness.</p>
            <p className="text-body text-neutral-700">Each area offers a different experience, so where you go will depend on what you enjoy and how much time you have.</p>
            <p className="text-body text-neutral-700">The island is also home to many First Nations, whose cultures, histories and connections to the land and sea continue to shape the region.</p>
          </div>
        </div>
      </Section>
      <Block id="destinations" heading="Explore Vancouver Island by Region" lede="Five regions. Different landscapes. Endless places to discover." ground="sunken">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <div className="flex justify-center rounded-card bg-paper p-6">
            <IslandMap />
          </div>
          <ul className="flex flex-col gap-6">
            {subregions()
              .filter((r) => r.id !== "cowichan-valley")
              .map((r) => (
                <li key={r.id} className="flex flex-col gap-1">
                  <h3 className="text-panel text-neutral-900">{r.name}</h3>
                  <p className="text-body text-neutral-600">{r.summary}</p>
                  <div>
                    <ArrowLink href={to(r)}>Explore</ArrowLink>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      </Block>
      <Block heading="Featured Vancouver Island Destinations" lede="Explore some of the island's best-known cities, towns and coastal communities." more={{ label: "View All Vancouver Island Destinations", href: to(vi) }}>
        <Grid cols="md:grid-cols-2">
          {VI_FEATURED.map((f) => {
            const d = dest(f.id);
            return (
              <li key={f.id}>
                <ExploreCard photo={d.hero!} title={f.title ?? d.name} text={f.text} href={to(d)} cta={f.cta} />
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
              <section key={id} aria-labelledby={`next-${id}`} className="rounded-card border border-neutral-150 bg-paper p-6">
                <h3 id={`next-${id}`} className="text-panel text-neutral-900">
                  {r.name}
                </h3>
                <ul className="mt-2 flex flex-col">
                  {r.members!.map((m) => (
                    <li key={m.id}>
                      <Link href={to(dest(m.id))} className="group flex min-h-tap items-center justify-between gap-4 border-b border-neutral-150 py-2 text-body text-azure-600 last:border-0 hover:text-azure-700 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-azure-600/50">
                        {m.label}
                        <ChevronRight aria-hidden size={18} strokeWidth={2} className="shrink-0 transition-transform duration-150 ease-arc group-hover:translate-x-0.5" />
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
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6">
          {tiles("vancouver-island").map((t) => (
            <li key={t.id}>
              <Tile photo={t.photo} title={t.name} href={href(route.experience("vancouver-island", t.id))} />
            </li>
          ))}
        </ul>
      </Block>
      <Block id="itineraries" heading="Vancouver Island Road Trips & Itineraries" lede="Discover the island at your own pace with our suggested routes and day-by-day itineraries." ground="sunken" more={{ label: "View All Vancouver Island Itineraries", href: href(route.itineraries()) }}>
        <div className="flex flex-col gap-6">
          <ExploreCard wide photo={dest("cowichan-valley").hero!} meta="Featured itinerary, 7 days" title="The Vancouver Island Highlights Road Trip" text="Discover historic Victoria, the island's countryside, beautiful beaches and the wild west coast. Victoria, Cowichan Valley, Parksville, Tofino, Ucluelet." />
          <Grid cols="md:grid-cols-2">
            {trips.map((i) => (
              <li key={i.title}>
                <ExploreCard photo={i.photo} meta={i.meta} title={i.title} text={i.text} href={i.href} cta="View itinerary" />
              </li>
            ))}
          </Grid>
        </div>
      </Block>
      <Block heading="Vancouver Island in Every Season" lede="Discover a different side of the island throughout the year.">
        <div className="flex flex-col gap-8">
          <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2">
            {VI_SEASONS.map((s) => (
              <li key={s.name}>
                <Tile photo={s.photo} title={s.name} text={`${s.months}. ${s.text}`} href={guide(s.slug)!} aspect="aspect-3/2" />
              </li>
            ))}
          </ul>
          <div className="flex justify-center">
            <ArrowLink href={guide("best-time-to-visit-vancouver-island")!}>Read our guide to the best time to visit Vancouver Island</ArrowLink>
          </div>
        </div>
      </Block>
      <Block heading="Getting to Vancouver Island" lede="Vancouver Island is accessible by ferry, plane and seaplane." ground="sunken">
        <div className="flex flex-col gap-12">
          <Grid cols="md:grid-cols-2">
            <li>
              <ExploreCard photo={town("nanaimo").hero!} title="By Ferry" text="Connections from mainland BC and Washington State." href={guide("vancouver-to-vancouver-island-how-to-get-there")} cta="How to get there" />
            </li>
            <li>
              <ExploreCard photo={local("/prototype/media/victoria/image61.jpg", "A floatplane taking off from Victoria's harbor")} title="By Air" text="Regional airports and scenic seaplane flights." href={guide("vancouver-to-vancouver-island-how-to-get-there")} cta="How to get there" />
            </li>
          </Grid>
          <div className="flex max-w-3xl flex-col gap-4">
            <SectionIntro heading="Getting Around the Island" lede="A car is useful for exploring rural communities, beaches and provincial parks. Some destinations, such as Victoria and Sidney, are also easy to explore without one." />
            <ul className="flex flex-col border-t border-neutral-150">
              <RowLink title="How to Get to Vancouver Island" href={guide("vancouver-to-vancouver-island-how-to-get-there")!} />
              <RowLink title="Getting Around Vancouver Island" href={guide("how-to-get-around-vancouver-island")!} />
              <li className="flex min-h-tap items-center justify-between gap-4 py-3 md:px-2">
                <span className="text-body font-semibold text-neutral-900">Visiting Vancouver Island Without a Car</span>
                <span className="text-body text-neutral-600">Guide coming soon</span>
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
      <Faqs items={FAQS["vancouver-island"]} />
      <StayBand heading="Find Your Vancouver Island Stay" lede="Discover oceanfront homes, cozy cabins and beautiful places to stay with ArcTrips Stays." photo={town("sooke").hero!} href={staysIn("vancouver-island")} />
      <Section>
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Explore More of British Columbia" />
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {moreBc.map(([d, label]) => (
              <li key={d.id}>
                <Tile photo={d.hero!} title={label} href={to(d)} aspect="aspect-3/2" />
              </li>
            ))}
          </ul>
          <div>
            <ArrowLink href={href(route.destinationsHub())}>View All BC Destinations</ArrowLink>
          </div>
        </div>
      </Section>
    </>
  );
}

/* ── Subregion ────────────────────────────────────────────────────────────── */

export function SubregionPage({ region }: { region: Destination }) {
  const members = region.members ?? [];
  return (
    <>
      <PageNav label={region.name} trail={v2Trail([{ label: region.name }], true)} />
      <Section spacing="hero">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionIntro level={1} heading={region.name} lede={region.summary} />
          {region.hero ? (
            <div className="relative aspect-3/2 overflow-hidden rounded-card bg-neutral-100 shadow-media">
              <Image src={region.hero.src} alt={region.hero.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          ) : null}
        </div>
      </Section>
      <Section divider>
        <div className="flex flex-col gap-8">
          <SectionIntro heading={`Destinations in ${region.name}`} />
          {members.length ? (
            <ul className="grid grid-cols-1 gap-x-12 border-t border-neutral-150 pt-4 md:grid-cols-2">
              {members.map((m) => {
                const d = dest(m.id);
                return <RowLink key={m.id} photo={d.hero} title={m.label} text={d.summary} href={to(d)} />;
              })}
            </ul>
          ) : (
            <EmptyState
              title="Destination guides coming soon"
              body={`We are writing the guides for ${region.name}. The rest of the island is ready to explore now.`}
              action={
                <Button href={href(route.vancouverIslandV2())} variant="secondary">
                  Explore Vancouver Island
                </Button>
              }
            />
          )}
        </div>
      </Section>
      <StayBand heading="Looking for Somewhere to Stay?" lede="Discover vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={region.hero ?? STAY_PHOTO} href={staysIn("vancouver-island")} />
    </>
  );
}

