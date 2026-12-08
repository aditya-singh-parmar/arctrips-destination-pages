/* The design system specimen, for the owner's approval before the pages move onto it (D-33). Every component is
   shown with real content from the site, and Hermelie's two page designs are assembled from it at full width. */
import fs from "node:fs";
import path from "node:path";
import { BookOpen, CalendarDays, Car, Clock, Compass, Map as MapIcon, MapPin, Mountain, Plane, Sparkles, Sun } from "lucide-react";
import { Badge, Button, ButtonLink, ArrowLink } from "../../../ds/components/Button";
import { Block, Grid, Section, SectionHeader, Wrap } from "../../../ds/components/Section";
import { DestinationCard, FeatureList, GuideRow, PhotoStrip, Tile } from "../../../ds/components/Cards";
import { PhotoHero, SplitHero } from "../../../ds/components/Hero";
import { Breadcrumb, Header } from "../../../ds/components/Navigation";
import { SectionTabs } from "../../../ds/components/SectionTabs";
import { Directory, EmptyState, Faq, FactGrid, Footer, Prose, StayBand } from "../../../ds/components/Content";
import { EmailCapture } from "../../../ds/components/EmailCapture";
import { IslandMap, Locator } from "../../../ds/map/IslandMap";
import { cloudinary, getDestination, getGuide, getTown, local } from "../rebuild/_lib/content";
import { tiles } from "../rebuild/_lib/experiences";
import { STAYS_URL, href, route } from "../rebuild/_lib/urls";

const ORIGIN = "https://arctrips-destination-pages.vercel.app";
const town = (id: string) => getTown(id)!;
const to = (id: string) => href(route.destination(getDestination(id)!));
const guide = (slug: string) => {
  const g = getGuide(slug);
  return g ? href(route.article(g)) : undefined;
};
type Faq = { question: string; answer: string };
const FAQS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "app/proto/rebuild/_data/v2-faqs.json"), "utf8")) as Record<"bc" | "vancouver-island", Faq[]>;

const AERIAL = cloudinary("arcstudio/wnrrcrf4lnalgzbjvsz8", "The islands and inlets of Clayoquot Sound seen from the air above Tofino", 2400, 1350);
const ISLAND_HERO = cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist", 1200, 1500);

const NAV = [
  { label: "Destinations", href: href(route.homeV2()), current: true },
  { label: "Experiences", href: href(route.experiences("bc")) },
  { label: "Itineraries", href: href(route.itineraries()) },
  { label: "Travel guides", href: href(route.guidesHub()) },
];

const TABS = [
  { id: "colour", label: "Colour" },
  { id: "type", label: "Type" },
  { id: "shape", label: "Shape and space" },
  { id: "components", label: "Components" },
  { id: "map", label: "Map" },
  { id: "pages", label: "Pages" },
  { id: "seo", label: "Search" },
];

const SWATCHES: { group: string; role: string; items: { token: string; hex: string; use: string; dark?: boolean }[] }[] = [
  {
    group: "Azure",
    role: "The Pacific off Long Beach. Every action, link, selection and focus ring, and the map.",
    items: [
      { token: "azure-100", hex: "#EAF2FB", use: "Mist band, map water, icon wells" },
      { token: "azure-200", hex: "#D4E4F6", use: "Copy on navy and deep azure, selection" },
      { token: "azure-300", hex: "#A9C9EC", use: "Map zone, link underline" },
      { token: "azure-400", hex: "#7EAFDF", use: "Map zone, list markers" },
      { token: "azure-600", hex: "#2874BA", use: "Primary action, focus ring", dark: true },
      { token: "azure-700", hex: "#21639E", use: "Links, current nav item", dark: true },
      { token: "azure-deep", hex: "#0A4B83", use: "The stay band", dark: true },
      { token: "navy", hex: "#0B3356", use: "Footer, hero panel, south zone", dark: true },
    ],
  },
  {
    group: "Ink and paper",
    role: "Cool neutrals. Text a reader has to read is 600 or darker.",
    items: [
      { token: "paper", hex: "#FFFFFF", use: "The page" },
      { token: "neutral-50", hex: "#F9F9F9", use: "Sunken band" },
      { token: "neutral-150", hex: "#E5E6E7", use: "Every hairline" },
      { token: "neutral-300", hex: "#BABDC1", use: "Input borders, dashed empty states" },
      { token: "neutral-600", hex: "#5F616C", use: "Quiet copy: ledes, card lines, meta", dark: true },
      { token: "neutral-800", hex: "#26272E", use: "Running copy", dark: true },
      { token: "neutral-900", hex: "#181A1E", use: "Headings, ink", dark: true },
    ],
  },
  {
    group: "Emerald and status",
    role: "The ArcTrips emerald marks wildlife and availability, never navigation. Status always has an icon and a word.",
    items: [
      { token: "ocean-100", hex: "#E8F4F0", use: "Wildlife badge ground" },
      { token: "ocean-600", hex: "#2F7D64", use: "Wildlife accent", dark: true },
      { token: "success-700", hex: "#1C4D3C", use: "Confirmation text", dark: true },
      { token: "error-600", hex: "#C9372C", use: "Invalid field, error text", dark: true },
    ],
  },
];

const TYPE: { name: string; cls: string; spec: string; sample: string; use: string }[] = [
  { name: "display", cls: "text-display", spec: "40 to 72px, 600, 1.02, -3.2%", sample: "Discover British Columbia", use: "The landing h1, on the hero panel" },
  { name: "title", cls: "text-title", spec: "36 to 56px, 600, 1.05, -3%", sample: "Vancouver Island", use: "The h1 of every other page" },
  { name: "heading", cls: "text-heading", spec: "28 to 40px, 600, 1.1, -2.6%", sample: "Explore Vancouver Island by Region", use: "Section headings, h2" },
  { name: "subheading", cls: "text-subheading", spec: "19 to 22px, 600, 1.3, -1.4%", sample: "Ucluelet and the Wild Pacific Trail", use: "Cards, tiles, panels, h3" },
  { name: "lede", cls: "text-lede", spec: "18 to 21px, 400, 1.55", sample: "From wild coastlines to charming seaside communities.", use: "The sentence under a page h1" },
  { name: "body", cls: "text-body", spec: "17px, 400 and 600, 1.65", sample: "Explore ancient rainforests, sandy beaches, coastal towns and some of British Columbia's most remarkable wildlife.", use: "Copy, section ledes, links, card lines" },
  { name: "label", cls: "text-label font-medium", spec: "15px, 500, 1.4", sample: "Search Accommodation", use: "Buttons, tabs, nav, breadcrumb, field labels" },
  { name: "caption", cls: "text-caption", spec: "13px, 400 and 500, 1.5", sample: "© 2026 ArcTrips. All rights reserved.", use: "Badges, legal line, hints" },
];

function DocHeader({ heading, lede }: { heading: string; lede: string }) {
  return <SectionHeader heading={heading} lede={lede} align="start" />;
}

/** A labelled demo surface inside the specimen. */
function Demo({ label, children, ground = "paper", className = "" }: { label: string; children: React.ReactNode; ground?: "paper" | "navy" | "deep"; className?: string }) {
  const g = ground === "navy" ? "on-dark bg-navy" : ground === "deep" ? "on-dark bg-azure-deep" : "bg-paper ring-1 ring-neutral-150 ring-inset";
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-label font-medium text-neutral-600">{label}</figcaption>
      <div className={`rounded-card p-6 sm:p-8 ${g} ${className}`}>{children}</div>
    </figure>
  );
}

/** A full-width page design assembled from the components, introduced by a mist band. */
function PageFrame({ id, name, note, children }: { id?: string; name: string; note: string; children: React.ReactNode }) {
  return (
    <div id={id}>
      <div className="border-y border-azure-200 bg-azure-100">
        <Wrap className="flex flex-col gap-1 py-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
          <h2 className="text-subheading">{name}</h2>
          <p className="text-body text-neutral-600">{note}</p>
        </Wrap>
      </div>
      {children}
    </div>
  );
}

export default function DesignSystemPage() {
  const bcTiles = tiles("bc").slice(0, 6);
  const islandRegions = [
    { zone: "north" as const, name: "North Vancouver Island", short: "North", text: "Remote beaches, coastal wilderness and wildlife.", href: to("north-vancouver-island") },
    { zone: "north-central" as const, name: "North Central Vancouver Island", short: "North Central", text: "Mountain trails, fishing and marine adventures.", href: to("north-central-vancouver-island") },
    { zone: "central" as const, name: "Central Vancouver Island", short: "Central", text: "Sandy beaches, vineyards and countryside.", href: to("central-vancouver-island") },
    { zone: "west-coast" as const, name: "West Coast", short: "West Coast", text: "Wild beaches, surfing and ancient rainforests.", href: to("west-coast") },
    { zone: "south" as const, name: "South Vancouver Island", short: "South", text: "Historic cities, gardens and seaside communities.", href: to("south-vancouver-island") },
  ];
  const islandCrumbs = [
    { label: "British Columbia", href: href(route.homeV2()) },
    { label: "Vancouver Island", href: href(route.vancouverIslandV2()) },
  ];

  return (
    <>
      <Header links={NAV} home={href(route.homeV2())} searchHref={href(route.search())} />
      <main id="main">
        <section className="bg-paper pt-12 pb-10 md:pt-20 md:pb-14">
          <Wrap className="flex flex-col gap-6">
            <Breadcrumb items={[{ label: "British Columbia", href: href(route.homeV2()) }, { label: "Design system" }]} />
            <h1 className="max-w-4xl text-title">One design system for every destination page</h1>
            <p className="max-w-lede text-lede text-neutral-700">
              Photography is the stage, the type is quiet and exact, and every page offers a way forward. This page is the whole system: its colours, its type, its components, the island map, and Hermelie&apos;s two page designs built from them.
            </p>
            <div className="flex flex-wrap gap-x-8 gap-y-2 text-body text-neutral-600">
              <span>Inter, one family</span>
              <span>Locked brand colours</span>
              <span>Square corners (D-30)</span>
              <span>Replaces @arctrips/ui in this repo</span>
            </div>
          </Wrap>
        </section>
        <SectionTabs label="Design system sections" tabs={TABS} />

        {/* ── Colour ── */}
        <Section id="colour">
          <div className="flex flex-col gap-12">
            <DocHeader heading="Colour" lede="The locked brand hues and nothing else. Azure acts, navy grounds, emerald means wildlife. Photography supplies the rest of the colour." />
            {SWATCHES.map((s) => (
              <div key={s.group} className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h3 className="text-subheading">{s.group}</h3>
                  <p className="max-w-measure text-body text-neutral-600">{s.role}</p>
                </div>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
                  {s.items.map((c) => (
                    <li key={c.token} className="flex flex-col gap-3">
                      <span className="block aspect-3/2 rounded-card ring-1 ring-neutral-900/8 ring-inset" style={{ background: `var(--color-${c.token})` }} />
                      <span className="flex flex-col">
                        <span className="text-body font-semibold text-neutral-900">{c.token}</span>
                        <span className="text-caption text-neutral-600 tabular-nums">{c.hex}</span>
                        <span className="text-caption text-neutral-600">{c.use}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* ── Type ── */}
        <Section id="type" ground="sunken">
          <div className="flex flex-col gap-12">
            <DocHeader heading="Type" lede="Inter alone, variable. Above 32px it draws in its display cut, finer and tighter, so large headings stop shouting at 800 weight and sit at 600. Eight styles; a section uses three." />
            <ul className="flex flex-col">
              {TYPE.map((t) => (
                <li key={t.name} className="grid grid-cols-1 gap-3 border-t border-neutral-200 py-7 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] md:gap-10">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-body font-semibold text-neutral-900">{t.name}</span>
                    <span className="text-caption text-neutral-600 tabular-nums">{t.spec}</span>
                    <span className="text-caption text-neutral-600">{t.use}</span>
                  </div>
                  <p className={`${t.cls} text-neutral-900`}>{t.sample}</p>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-1 gap-10 border-t border-neutral-200 pt-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
              <div className="flex flex-col gap-1">
                <h3 className="text-subheading">Reading</h3>
                <p className="text-body text-neutral-600">Guides set at 68 characters a line. A heading has more space above it than below, so it belongs to what follows.</p>
              </div>
              <Prose>
                <h2>Where to Watch Whales on Vancouver Island</h2>
                <p>
                  Whales pass the island from spring to fall. The west coast sees gray whales on their spring migration, and humpbacks feed off Tofino and Ucluelet through the summer. On the east side, orcas travel the waters off Victoria, Sidney and Campbell River.
                </p>
                <h3>When to go</h3>
                <ul>
                  <li>March to May for the gray whale migration past the west coast</li>
                  <li>June to September for humpbacks and orcas, and the calmest water</li>
                </ul>
                <p>
                  Book a licensed operator that follows the <a href={guide("best-places-for-whale-watching-on-vancouver-island") ?? "#"}>whale watching guidelines</a>, and bring a warm layer: it is colder on the water than on shore.
                </p>
              </Prose>
            </div>
          </div>
        </Section>

        {/* ── Shape and space ── */}
        <Section id="shape">
          <div className="flex flex-col gap-12">
            <DocHeader heading="Shape and space" lede="Square-ish corners from the Stays guest kit: controls 6px, cards and photos 12px. Depth is navy tinted and used once per surface. Spacing runs on 4px." />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <Demo label="Radius: control 6px, card 12px">
                <div className="flex items-end gap-4">
                  <span className="block h-11 w-28 rounded-control bg-azure-600" />
                  <span className="block h-24 flex-1 rounded-card bg-azure-200" />
                </div>
              </Demo>
              <Demo label="Depth: lift for hover, raise for panels">
                <div className="flex gap-4">
                  <span className="block h-24 flex-1 rounded-card bg-paper shadow-lift" />
                  <span className="block h-24 flex-1 rounded-card bg-paper shadow-raise" />
                </div>
              </Demo>
              <Demo label="Space: 4, 8, 12, 16, 24, 32, 48, 72">
                <div className="flex items-end gap-2">
                  {[1, 2, 3, 4, 6, 8, 12, 18].map((n) => (
                    <span key={n} className="block w-full rounded-control bg-azure-300" style={{ height: `${n * 4}px` }} />
                  ))}
                </div>
              </Demo>
            </div>
            <FactGrid
              cols={4}
              items={[
                { term: "Content width", value: "1200px, with a 20 to 40px gutter" },
                { term: "Section rhythm", value: "48 to 72px above and below" },
                { term: "Reading measure", value: "68 characters; ledes 56" },
                { term: "Touch target", value: "44px minimum, 52px for large buttons" },
              ]}
            />
          </div>
        </Section>

        {/* ── Components ── */}
        <Section id="components" ground="sunken">
          <div className="flex flex-col gap-12">
            <DocHeader heading="Components" lede="Each one in its states. One primary button per screen; everything else is secondary or a link." />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <Demo label="Buttons on paper: primary, secondary, quiet, disabled, loading">
                <div className="flex flex-wrap items-center gap-3">
                  <ButtonLink href={STAYS_URL} variant="primary" size="lg">
                    Search Accommodation
                  </ButtonLink>
                  <ButtonLink href={href(route.experiences("bc"))} icon="arrow">
                    All experiences
                  </ButtonLink>
                  <ButtonLink href={href(route.guidesHub())} variant="quiet">
                    Travel guides
                  </ButtonLink>
                  <ButtonLink href="#" disabled>
                    Unavailable
                  </ButtonLink>
                  <Button variant="primary" loading>
                    Adding you
                  </Button>
                </div>
              </Demo>
              <Demo label="Buttons on navy and deep azure" ground="navy">
                <div className="flex flex-wrap items-center gap-3">
                  <ButtonLink href={href(route.homeV2())} variant="inverse" size="lg">
                    Explore Destinations
                  </ButtonLink>
                  <ButtonLink href={href(route.experiences("bc"))} variant="inverseOutline" size="lg">
                    Discover Experiences
                  </ButtonLink>
                </div>
              </Demo>
              <Demo label="Links and badges">
                <div className="flex flex-col items-start gap-4">
                  <ArrowLink href={to("tofino")}>Explore Tofino</ArrowLink>
                  <p className="text-body text-neutral-800">
                    Inline links read as <a href={to("ucluelet")} className="text-azure-700 underline decoration-azure-300 hover:decoration-azure-700">underlined azure text</a> inside copy.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge>Coming soon</Badge>
                    <Badge tone="azure">Seasonal guide</Badge>
                    <Badge tone="wildlife">Whales in season</Badge>
                  </div>
                </div>
              </Demo>
              <Demo label="Breadcrumb: the last item is the page">
                <Breadcrumb items={[...islandCrumbs, { label: "West Coast", href: to("west-coast") }, { label: "Ucluelet" }]} />
              </Demo>
              <Demo label="Email capture: empty, invalid, sending, done" className="flex flex-col gap-8">
                <EmailCapture label="Get an email when kayaking tours open" hint="One email when it opens. Nothing else." />
                <EmailCapture label="Get an email when kayaking tours open" status="error" message="That email address is missing something. Check it and try again." />
                <EmailCapture label="Get an email when kayaking tours open" status="submitting" />
                <EmailCapture label="Get an email when kayaking tours open" status="success" />
              </Demo>
              <Demo label="Empty: a guide that is still being written">
                <EmptyState icon={BookOpen} level={3} heading="This guide is being written" body="Our guide to birdwatching on Vancouver Island is on its way. Our British Columbia guide covers it in the meantime." action={{ label: "Wildlife watching in BC", href: href(route.experience("bc", "wildlife-watching")) }} />
              </Demo>
            </div>
            <div className="flex flex-col gap-6">
              <h3 className="text-subheading">At a glance</h3>
              <div className="rounded-card bg-paper px-6 ring-1 ring-neutral-150 ring-inset sm:px-8">
                <FactGrid
                  items={[
                    { icon: CalendarDays, term: "Best time to visit", value: "May to September for most outdoor activities" },
                    { icon: Clock, term: "Suggested stay", value: "3 to 5 days in one area, 7 to 14 for a road trip" },
                    { icon: Plane, term: "Getting here", value: "Ferry, airplane or seaplane" },
                    { icon: Car, term: "Getting around", value: "A car is useful for exploring several areas" },
                    { icon: Mountain, term: "Known for", value: "Rainforests, beaches, wildlife and coastal towns" },
                    { icon: Sparkles, term: "Popular activities", value: "Fishing, whale watching, hiking and surfing" },
                  ]}
                />
              </div>
            </div>
          </div>
        </Section>

        {/* ── Map ── */}
        <Section id="map">
          <div className="flex flex-col gap-12">
            <DocHeader heading="Map" lede="The coastline from Discover Vancouver Island, with Hermelie's five regions as zones clipped to it. Point at a region in the list and its zone lights; a zone links to its region page. Town pages take the locator." />
            <IslandMap regions={islandRegions} />
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              <Locator place="Tofino" at="Tofino" />
              <Locator place="Ucluelet" at="Ucluelet" />
              <Locator place="Victoria" at="Victoria" />
              <Locator place="Campbell River" at="Campbell River" />
            </div>
          </div>
        </Section>

        {/* ── Pages ── */}
        <div id="pages">
          <PageFrame name="Page: British Columbia" note="Hermelie's province design, top half, built from the system.">
            <PhotoHero photo={AERIAL} level={2} heading="Discover British Columbia" lede="Wild coastlines, beautiful lakes, mountain adventures and unforgettable experiences." primary={{ label: "Explore Destinations", href: "#bc-regions" }} secondary={{ label: "Discover Experiences", href: href(route.experiences("bc")) }} />
            <Block id="bc-regions" heading="Explore British Columbia by Region" lede="From wild coastlines and lively cities to mountain villages, discover the different sides of British Columbia.">
              <Grid cols={2}>
                {[
                  { photo: cloudinary("guides/tofino/beaches/long-beach-2", "One walker alone on the wet sand at Long Beach in low mist"), name: "Vancouver Island", text: "Wild coastlines, ancient rainforests, seaside communities and marine wildlife.", href: href(route.vancouverIslandV2()) },
                  { photo: town("vancouver").hero!, name: "Vancouver", text: "Waterfront walks, city attractions, diverse food and nearby outdoor adventures.", href: to("vancouver") },
                  { photo: town("whistler").hero!, name: "Whistler", text: "Alpine lakes, mountain biking, skiing and year-round mountain adventures.", href: to("whistler") },
                  { photo: getDestination("kootenay-rockies")!.hero!, name: "Kootenay Rockies", text: "Mountain towns, natural hot springs, beautiful lakes and outdoor adventures.", href: to("kootenay-rockies") },
                ].map((r) => (
                  <li key={r.name}>
                    <DestinationCard photo={r.photo} title={r.name} text={r.text} href={r.href} />
                  </li>
                ))}
              </Grid>
            </Block>
            <Block heading="What Do You Love to Do?" lede="Discover exciting activities and experiences across British Columbia." ground="sunken" more={{ label: "Explore All Experiences", href: href(route.experiences("bc")) }}>
              <Grid cols={3}>
                {bcTiles.map((t) => (
                  <li key={t.id}>
                    <Tile photo={t.photo} title={t.name} href={href(route.experience("bc", t.id))} />
                  </li>
                ))}
              </Grid>
            </Block>
            <Block heading="Discover More of British Columbia" align="center">
              <FeatureList
                items={[
                  { icon: MapPin, title: "Discover New Places", text: "Explore well-known destinations and quieter communities." },
                  { icon: Compass, title: "Find Things to Do", text: "Discover activities that make each destination special." },
                  { icon: MapIcon, title: "Explore at Your Own Pace", text: "Use our travel guides and itineraries for inspiration." },
                ]}
              />
            </Block>
            <Block heading="Travel Guides for British Columbia" lede="Plan the trip with guides written from the places themselves." align="start" more={{ label: "All travel guides", href: href(route.guidesHub()) }}>
              <ul>
                {[
                  { slug: "best-places-to-visit-in-british-columbia", kind: "Destination guide", title: "Best Places to Visit in British Columbia", text: "Discover coastal towns, mountain villages and beautiful natural landscapes.", photo: AERIAL },
                  { slug: "best-time-to-visit-vancouver-island", kind: "Seasonal guide", title: "Best Time to Visit Vancouver Island", text: "Find out what to expect during each season.", photo: local("/prototype/media/victoria/image47.jpg", "The Inner Harbour in Victoria with flower baskets, floating docks and the Parliament Buildings") },
                  { slug: "visiting-bc-without-a-car", kind: "Travel guide", title: "Exploring British Columbia Without a Car", text: "Learn how to travel around BC using ferries, buses, trains, shuttles and public transportation.", photo: local("/prototype/media/victoria/image61.jpg", "A floatplane taking off from Victoria's harbor") },
                ].map((g) => (
                  <GuideRow key={g.slug} photo={g.photo} kind={g.kind} title={g.title} text={g.text} href={guide(g.slug)} />
                ))}
              </ul>
            </Block>
            <StayBand heading="Looking for Somewhere to Stay?" lede="Discover vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={town("ucluelet").hero!} href={`${STAYS_URL}/canada/bc`} />
            <Faq id="bc-faqs" items={FAQS.bc.slice(0, 4)} schema />
          </PageFrame>

          <PageFrame name="Page: Vancouver Island" note="Hermelie's island design, first sections, built from the system.">
            <SplitHero
              level={2}
              crumbs={<Breadcrumb items={islandCrumbs} origin={ORIGIN} />}
              heading="Vancouver Island"
              lede="From wild coastlines to charming seaside communities."
              body="Explore ancient rainforests, sandy beaches, coastal towns and some of British Columbia's most remarkable wildlife. From the streets of Victoria to the rugged shores of Tofino, Vancouver Island offers something different around every corner."
              place="Canada's Pacific Coast"
              more={{ label: "Discover the island", href: "#island-regions" }}
              photo={ISLAND_HERO}
              below={
                <PhotoStrip
                  items={[
                    { photo: town("victoria").hero!, caption: "Coastal cities" },
                    { photo: cloudinary("guides/tofino/hiking/_category-1", "A rainforest trail near Tofino", 900, 675), caption: "Ancient rainforests" },
                    { photo: cloudinary("guides/tofino/whale-watching/_category-1", "A whale surfacing off the coast near Tofino", 900, 675), caption: "Marine wildlife" },
                  ]}
                />
              }
            />
            <Section ground="sunken">
              <div className="flex flex-col gap-8">
                <SectionHeader heading="Vancouver Island at a Glance" align="start" />
                <FactGrid
                  items={[
                    { icon: Sun, term: "Best time to visit", value: "May to September for most outdoor activities" },
                    { icon: Clock, term: "Suggested stay", value: "3 to 5 days in one area, 7 to 14 for a road trip" },
                    { icon: Plane, term: "Getting here", value: "Ferry, airplane or seaplane" },
                  ]}
                />
              </div>
            </Section>
            <Block id="island-regions" heading="Explore Vancouver Island by Region" lede="Five regions. Different landscapes. Endless places to discover.">
              <IslandMap id="island-map-page" regions={islandRegions} />
            </Block>
            <Block heading="Find Your Next Destination" lede="Explore more cities, small towns and outdoor destinations across Vancouver Island." ground="mist">
              <Directory
                groups={[
                  { heading: "South Vancouver Island", href: to("south-vancouver-island"), links: [{ label: "Victoria", href: to("victoria") }, { label: "Saanich & Oak Bay", href: to("saanich-oak-bay") }, { label: "Sidney & North Saanich", href: to("sidney") }, { label: "Sooke & Southwest Coast", href: to("sooke") }] },
                  { heading: "West Coast", href: to("west-coast"), links: [{ label: "Tofino", href: to("tofino") }, { label: "Ucluelet", href: to("ucluelet") }, { label: "Port Renfrew", href: to("port-renfrew") }] },
                  { heading: "Central Vancouver Island", href: to("central-vancouver-island"), links: [{ label: "Cowichan Valley & Cowichan Lake", href: to("cowichan-valley") }, { label: "Parksville, Qualicum & Nanoose", href: to("parksville") }] },
                ]}
              />
            </Block>
          </PageFrame>
        </div>

        {/* ── Search ── */}
        <Section id="seo">
          <div className="flex flex-col gap-10">
            <DocHeader heading="Built for search" lede="The components carry the rules, so a page cannot forget them." />
            <FactGrid
              cols={2}
              items={[
                { term: "One h1, a true outline", value: "Every component takes a heading level, so the same card sits under an h2 or an h3 and the outline never skips." },
                { term: "Words in the page", value: "FAQ answers use native disclosure: closed to the reader, present for search engines. Nothing is loaded on click." },
                { term: "Structured data", value: "The breadcrumb writes BreadcrumbList and the FAQ writes FAQPage, from the same content the reader sees." },
                { term: "Real alt text", value: "Every photograph takes its description from the content; a card's photo is described, not left blank." },
                { term: "Links that crawl", value: "Cards, tiles, tabs, the map and the directory are plain links. The menu works without JavaScript." },
                { term: "Fast first paint", value: "One variable font file, the hero photo loads first, everything below loads as it nears the screen, and no layout shifts." },
              ]}
            />
          </div>
        </Section>
      </main>
      <Footer
        home={href(route.homeV2())}
        note="Discover British Columbia, one destination at a time."
        columns={[
          { heading: "Destinations", links: [{ label: "Vancouver Island", href: href(route.vancouverIslandV2()) }, { label: "Vancouver", href: to("vancouver") }, { label: "Whistler", href: to("whistler") }, { label: "Kootenay Rockies", href: to("kootenay-rockies") }] },
          { heading: "Explore BC", links: [{ label: "Experiences", href: href(route.experiences("bc")) }, { label: "Itineraries", href: href(route.itineraries()) }, { label: "Travel Guides", href: href(route.guidesHub()) }] },
          { heading: "ArcTrips", links: [{ label: "About Us", href: "https://arctrips.com/about", external: true }, { label: "Contact Us", href: "https://arctrips.com/help/guest", external: true }, { label: "ArcTrips Stays", href: STAYS_URL, external: true }, { label: "Privacy Policy", href: "https://arctrips.com/policies/privacy-policy", external: true }] },
        ]}
      />
    </>
  );
}
