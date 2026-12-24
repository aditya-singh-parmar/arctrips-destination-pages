/* Lists over the records: every guide by place, every town by region, and a region of the mainland. */
import { ArrowLink } from "../../../../ds/components/Button";
import { DestinationCard } from "../../../../ds/components/Cards";
import { StayBand } from "../../../../ds/components/Content";
import { Grid, Section, SectionHeader } from "../../../../ds/components/Section";
import { span } from "../../../../ds/explore/span";
import { Opening } from "../../../../ds/explore/Opening";
import { SectionTabs } from "../../../../ds/components/SectionTabs";
import { activityPhotos, allItineraries, getDestination, getGuide, getTown, guidesFor, local, townsIn } from "../../_lib/content";
import { tabName } from "../../_lib/catalog";
import { crowdsOf, placeStops, townStop, type Leg } from "../../_lib/explore";
import { TOWN_GROUPS, islandFrame, regionName } from "../../_lib/island";
import type { Destination } from "../../_lib/model";
import { trail } from "../../_lib/nav";
import { STAYS_URL, route, staysIn } from "../../_lib/urls";
import { Around } from "../Around";
import { Actions, inPlace, placeName, stayAt } from "../Booking";
import { Crumbs } from "../PageNav";
import { Beside, IconList, More, Pair, PhotoTiles, Questions, SeasonCards, TripCards, guideTile, townGuides } from "../Parts";
import { AERIAL, BC_SAYS } from "./Province";
import { says } from "./TownPages";

const crumb = (label: string) => [{ label: "British Columbia", href: route.home() }, { label }];

/* The province's and the island's guides by what they help with, the first that fits. */
const KINDS: [string, RegExp][] = [
  ["Planning and getting there", /plan-a|renting|to-pack|without-a-car|trip-cost|ferry|how-to-get|how-to-choose|travel-tips/],
  ["Seasonal guides", /-in-(spring|summer|fall|winter)$|best-time|festival/],
  ["Road trips and places", /drives|stops|best-places|hikes|beaches|ski-mountains/],
  ["Food and places to stay", /./],
];

/** A town without guides of its own still has a page to plan a trip with. */
const planTile = (id: string) => ({ title: `Plan a trip to ${placeName(getTown(id)!.name)}`, photo: (guidesFor(id).length ? getTown(id)!.photos[0] : undefined) ?? getTown(id)!.hero!, href: route.plan(id) });

const timeTile = (id: string) => { const t = getTown(id)!, photo = t.seasonCards.find((c) => c.photo.src !== t.hero?.src)?.photo ?? t.photos[0]; return photo ? [{ title: `Best time to visit ${placeName(t.name)}`, photo, href: route.bestTime(id) }] : []; };

export function GuidesHub() {
  /* The province and the island first, then region by region, each town's guides under its name. */
  const wide = ["bc", "vancouver-island"].map((id) => ({ d: getDestination(id)!, list: guidesFor(id) }));
  const tabs = [...wide.map((x) => ({ id: x.d.id, label: x.d.name })), ...TOWN_GROUPS.map((g) => ({ id: g.id, label: g.name }))];
  return (
    <>
      <Crumbs items={crumb("Travel guides")} />
      <Section className="pt-6 pb-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">Travel guides</h1>
            <p className="max-w-lede text-neutral-600">Where to go, when to come, how to get there and where to eat, written place by place.</p>
            <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Itineraries", href: route.itineraries() }]} />
          </div>
          <Pair photos={[local("/prototype/media/sooke/image28.jpg", getDestination("sooke")!.hero!.alt), AERIAL]} />
        </div>
      </Section>
      <SectionTabs label="Travel guides by region" tabs={tabs} />
      {wide.map((x, i) => (
        <Section key={x.d.id} id={x.d.id} ground={i % 2 ? "sunken" : "paper"}>
          <div className="mb-9">
            <SectionHeader heading={x.d.name} align="start" />
          </div>
          <div className="flex flex-col gap-12">
            {KINDS.map(([name, rx], k) => ({ name, list: x.list.filter((a) => KINDS.findIndex(([, r]) => r.test(a.slug)) === k && rx.test(a.slug)) })).filter((g) => g.list.length).map((g) => (
              <div key={g.name}>
                <h3 className="mb-5 text-subheading">{g.name}</h3>
                <PhotoTiles items={g.list.map(guideTile)} />
              </div>
            ))}
          </div>
        </Section>
      ))}
      {TOWN_GROUPS.map((g, i) => {
        const own = g.towns.filter((t) => guidesFor(t).length), rest = g.towns.filter((t) => !own.includes(t));
        return (
          <Section key={g.id} id={g.id} ground={i % 2 ? "sunken" : "paper"}>
            <div className="mb-9">
              <SectionHeader heading={g.name} align="start" />
            </div>
            <div className="flex flex-col gap-12">
              {own.map((t) => (
                <div key={t} id={t === g.id ? undefined : t}>
                  {g.towns.length > 1 ? <h3 className="mb-5 text-subheading">{getTown(t)!.name}</h3> : null}
                  <PhotoTiles items={[...townGuides(getTown(t)!, guidesFor(t)), planTile(t), ...(guidesFor(t).length < 3 ? timeTile(t) : [])]} />
                </div>
              ))}
              {rest.length ? (
                <div>
                  {own.length ? <h3 className="mb-5 text-subheading">More towns</h3> : null}
                  <PhotoTiles items={rest.length < 3 ? rest.flatMap((t) => [planTile(t), ...timeTile(t)]) : rest.map(planTile)} />
                </div>
              ) : null}
            </div>
          </Section>
        );
      })}
      <StayBand heading="Looking for somewhere to stay?" lede="Vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={getDestination("sooke")!.hero} href={STAYS_URL} cta="Find a stay" />
    </>
  );
}

/* Every town, region by region: the island's as its own page groups them (Sam), then the mainland and the Kootenays. */
const everywhere = (): Leg[] => {
  const vi = route.destination(getDestination("vancouver-island")!), hub = (id: string) => route.destination(getDestination(id)!);
  const island = islandFrame().regions.filter((r) => TOWN_GROUPS.some((g) => g.id === r.id)).map((r) => {
    const ids = townsIn("vancouver-island").filter((t) => r.towns.some((x) => x.name === t.name)).sort((x, y) => r.towns.findIndex((t) => t.name === x.name) - r.towns.findIndex((t) => t.name === y.name)).map((t) => t.id);
    const place = regionName(r);
    return { id: r.id, tab: place, name: `Vancouver Island: ${r.id === "cowichan" ? "the Cowichan Valley" : `the ${r.name.toLowerCase()}`}`, stops: ids.map((id) => townStop(id)), of: ids.slice(0, 2), more: { label: "See the whole island", href: `${vi}#map` } };
  });
  return [
    ...island,
    { id: "vancouver", tab: "Vancouver", name: "Vancouver", text: getTown("vancouver")!.summary, stops: placeStops("vancouver", 4), of: ["vancouver"], more: { label: "Explore Vancouver", href: hub("vancouver") } },
    { id: "whistler", tab: "Whistler and Squamish", name: "Whistler and Squamish", stops: [townStop("whistler"), townStop("squamish")], of: ["whistler", "squamish"], max: 9.4, more: { label: "Explore the Mainland", href: hub("mainland") } },
    { id: "okanagan", tab: "Okanagan", name: "Okanagan", text: getTown("okanagan")!.summary, stops: placeStops("okanagan", 4), of: ["okanagan"], more: { label: "Explore the Okanagan", href: hub("okanagan") } },
    { id: "kootenay-rockies", tab: "Kootenay Rockies", name: "Kootenay Rockies", text: getDestination("kootenay-rockies")!.summary, stops: [townStop("nelson"), ...placeStops("nelson", 3)], of: ["nelson"], max: 9.4, more: { label: "Explore the Kootenay Rockies", href: hub("kootenay-rockies") } },
  ];
};

export function DestinationsHub() {
  return (
    <>
      <Crumbs items={crumb("Destinations")} />
      <Section className="pt-6 pb-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">Destinations</h1>
            <p className="max-w-lede text-neutral-900">British Columbia by region and the towns in each. The map follows as you read; select a town to see where it is.</p>
            <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Itineraries", href: route.itineraries() }]} />
          </div>
          <Pair photos={[AERIAL, local("/prototype/media/squamish/image1.jpg", "Howe Sound seen from a rocky viewpoint")]} />
        </div>
      </Section>
      <Around legs={everywhere()} stays={getDestination("bc")!} />
      <StayBand heading="Looking for somewhere to stay?" lede="Vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={AERIAL} href={staysIn("bc")} cta="Find a stay" />
    </>
  );
}

const COLD = "The season for skiing at Whistler Blackcomb and the Okanagan resorts, with lights festivals in Vancouver.", GREEN = "Cherry blossoms in Vancouver, waterfalls at full strength in Squamish and orchards in bloom.", WARM = "Beaches and the Seawall, alpine hikes, the bike park and warm lakes.", GOLD = "Harvest in wine country and quieter trails in the mountains.";
const MAINLAND_SAYS = [COLD, COLD, GREEN, GREEN, GREEN, WARM, WARM, WARM, GOLD, GOLD, "Quieter towns between the harvest and the first full ski weeks.", COLD];

/* The mainland has the sections of the island's page. The words come from its towns' records and the province's guides. */
const MAINLAND = () => ({
  photos: [local("/prototype/media/vancouver/image4.jpg", "A round moon gate frames a pavilion and pond in the Chinese garden"), local("/prototype/media/whistler/image22.jpg", "Two paddleboarders on a calm mountain lake"), local("/prototype/media/squamish/image1.jpg", "Howe Sound seen from a rocky viewpoint"), local("/prototype/media/okanagan/image9.jpg", "Skaha Lake from a hillside, with hills on the far shore")],
  paras: [
    "The mainland is where most trips to British Columbia begin. Vancouver sits between the ocean and the North Shore mountains, with rainforest on the edge of downtown and Grouse Mountain 15 minutes away.",
    "The Sea to Sky Highway climbs from there along Howe Sound to Squamish, known for its granite and its trails, and on to Whistler, a mountain town for all four seasons.",
    "Inland, the Okanagan is a different country: warm lakes, orchards and more than 200 wineries between Vernon and Osoyoos.",
  ],
  glance: [
    { icon: "calendar", term: "Best time to visit", value: "June to September for lakes and trails; December to February for snow" },
    { icon: "clock", term: "Suggested stay", value: "4 to 5 days for Vancouver and Whistler, 9 to 10 with the Okanagan" },
    { icon: "plane", term: "Getting here", value: "Vancouver is the main gateway; Kelowna (YLW) serves the Okanagan" },
    { icon: "star", term: "Known for", value: "Stanley Park, the Sea to Sky Highway, Whistler Blackcomb and Okanagan wine" },
  ],
  seasons: [
    { name: "Spring", months: "March to May", text: "Cherry blossoms in Vancouver, waterfalls at full strength in Squamish and orchards in bloom in the Okanagan.", photo: local("/prototype/media/okanagan/image5.jpg", "Vineyard rows below rocky hills with a lake beyond"), href: route.article(getGuide("best-places-to-visit-in-bc-in-spring")!) },
    { name: "Summer", months: "June to August", text: "Beaches and the Seawall, alpine hikes, the bike park and warm lakes. The busiest season everywhere.", photo: local("/prototype/media/whistler/image32.jpg", "A glassy turquoise lake with snowy peaks behind"), href: route.article(getGuide("best-places-to-visit-in-bc-in-summer")!) },
    { name: "Fall", months: "September to November", text: "Harvest in wine country, quieter trails in the mountains and bald eagles arriving near Squamish.", photo: local("/prototype/media/okanagan/image7.jpg", "Dark grapes ripening on the vine in a vineyard"), href: route.article(getGuide("best-places-to-visit-in-bc-in-fall")!) },
    { name: "Winter", months: "December to February", text: "Skiing at Whistler Blackcomb and the Okanagan resorts, and lights festivals in Vancouver.", photo: local("/prototype/media/whistler/image13.jpg", "Snowy lanes and lit lodges in Whistler village at dusk"), href: route.article(getGuide("best-places-to-visit-in-bc-in-winter")!) },
  ],
  ways: [
    { icon: "plane", term: "By air", value: "Vancouver is the main gateway. Kelowna (YLW) is the closest airport to the wineries and lakes." },
    { icon: "car", term: "By car", value: "The Sea to Sky Highway runs from Vancouver to Squamish and on to Whistler, about two to two and a half hours. Allow a full day from Whistler to the Okanagan." },
    { icon: "bus", term: "Without a car", value: "Vancouver has the SkyTrain, SeaBus and buses, and Whistler village is easy on foot. A car is recommended in the Okanagan." },
    { icon: "ferry", term: "To Vancouver Island", value: "Ferries leave from Tsawwassen and Horseshoe Bay." },
  ],
  faqs: [
    { question: "What are the best places to visit on the mainland of British Columbia?", answer: "Vancouver for the city, the Seawall and the museums, Squamish for its granite and waterfalls, Whistler for the mountains, and the Okanagan for lakes and wine." },
    { question: "How far is Whistler from Vancouver?", answer: "About two to two and a half hours on the Sea to Sky Highway, which passes Squamish on the way. Winter driving needs more planning." },
    { question: "Do you need a car on the mainland?", answer: "Not in Vancouver, and not in Whistler once you are there. A car is recommended in the Okanagan, where the towns and wineries are spread along the valley." },
    { question: "When is the best time to visit?", answer: "June to September for lakes, trails and time outdoors. September and early October are harvest season in the Okanagan. December to February is for snow." },
    { question: "How many days do you need?", answer: "Vancouver and Whistler together take four or five days. Add the Okanagan and allow nine or ten." },
    { question: "Can you combine the mainland with Vancouver Island?", answer: "Yes. Ferries sail from Tsawwassen and Horseshoe Bay, and longer itineraries join Vancouver and Whistler with the island." },
  ],
});

export function RegionPage({ region }: { region: Destination }) {
  const towns = townsIn(region.id), ids = new Set(towns.map((t) => t.id)), name = region.name === "The Mainland" ? "the Mainland" : region.name;
  const trips = allItineraries().filter((i) => i.towns.some((t) => ids.has(t))).slice(0, 6), guides = towns.flatMap((t) => guidesFor(t.id)), wide = guides.length > 2 ? guides : [...guides, ...["best-places-to-visit-in-british-columbia", "visiting-bc-without-a-car", "renting-a-car-in-bc", "what-to-pack-for-a-bc-road-trip"].flatMap((s) => getGuide(s) ?? [])];
  /* What is best in each month, one activity from every town before a second from any. */
  const turns = Array.from({ length: 8 }, (_, i) => towns.flatMap((t) => t.activities.slice(i, i + 1).map((ta) => ({ t, ta })))).flat();
  const seen = new Set<string>();
  const tiles = turns.flatMap(({ t, ta }) => {
    const all = activityPhotos(ta), photo = (region.id === "mainland" ? all : [...all.slice(2), ...all]).find((p) => !seen.has(p.src)) ?? (seen.has(t.hero!.src) ? undefined : t.hero);
    if (!photo || !ta.best.length) return [];
    seen.add(photo.src);
    return [{ id: `${t.id}-${ta.activity}`, name: `${tabName(ta.activity, ta.name)} ${inPlace(t.name)}`, best: ta.best, good: ta.good, photo: { src: photo.src, alt: photo.alt }, href: route.activity(t.id, ta.activity) }];
  });
  const about = region.id === "mainland" ? MAINLAND() : undefined;
  const legs: Leg[] = towns.map((t) => ({ id: t.id, tab: t.name, name: t.name, text: t.summary, stops: placeStops(t.id, 5), of: [t.id], more: { label: `Explore ${placeName(t.name)}`, href: route.destination(t) } }));
  return (
    <>
      <Crumbs items={trail(region.id)} />
      <Opening crowds={crowdsOf(towns)} says={towns.length === 1 ? says(towns[0]) : MAINLAND_SAYS} tiles={tiles}>
        <h1 className="text-display">{region.name}</h1>
        <p className="max-w-[44ch] text-body text-neutral-900">{region.standfirst}</p>
        <Actions items={[{ label: "Book a stay", href: STAYS_URL, external: true }, { label: "Itineraries", href: route.itineraries() }]} />
      </Opening>
      <Around id="towns" heading={`Find your way around ${placeName(name)}`} legs={legs} stays={{ id: "bc", name }} where={{ label: "All destinations", href: route.destinationsHub() }} />
      {about ? (
        <Section id="about" ground="sunken">
          <Beside photos={about.photos}>
            <SectionHeader heading={`Get to know ${placeName(name)}`} align="start" />
            <div className="flex flex-col gap-4 text-neutral-700">{about.paras.map((p) => <p key={p}>{p}</p>)}</div>
            <div>
              <h3 className="mb-4 text-subheading">{`${region.name} at a glance`}</h3>
              <IconList items={about.glance} />
            </div>
          </Beside>
        </Section>
      ) : null}
      {about ? (
        <Section id="things-to-do">
          <div className="mb-9">
            <SectionHeader heading={`Best things to do ${inPlace(name)}`} lede="City sights, mountain trails, ski slopes and warm lakes, town by town." align="start" />
          </div>
          <PhotoTiles tall items={tiles.slice(0, 8).map((t) => ({ title: t.name, meta: `Best ${span(t.best)}`, photo: { ...t.photo, width: 1200, height: 900 }, href: t.href }))} />
        </Section>
      ) : null}
      {trips.length ? (
        <Section id="itineraries" ground={about ? "sunken" : "paper"}>
          <div className="mb-9">
            <SectionHeader heading="Road trips and itineraries" lede="Itineraries that pass through these towns." align="start" />
          </div>
          <TripCards trips={trips} />
          <More href={route.itineraries()}>All itineraries</More>
        </Section>
      ) : null}
      {about ? (
        <Section id="when">
          <div className="mb-9">
            <SectionHeader heading={`${region.name} in every season`} lede="What each season is for, from the cities to the mountains." align="start" />
          </div>
          <SeasonCards cards={about.seasons} />
        </Section>
      ) : null}
      {about ? (
        <Section id="getting-there" ground="sunken">
          <Beside photos={[local("/prototype/media/squamish/image29.jpg", "Howe Sound winding between dark mountains in evening light")]}>
            <SectionHeader heading={`Getting to ${name}, and around it`} align="start" />
            <IconList items={about.ways} />
            <ArrowLink href={route.article(getGuide("visiting-bc-without-a-car")!)}>Exploring BC without a car</ArrowLink>
          </Beside>
        </Section>
      ) : null}
      <Section id="guides" className={about ? undefined : "border-t border-neutral-150"}>
        <div className="mb-9">
          <SectionHeader heading="Travel guides" align="start" />
        </div>
        <PhotoTiles items={wide.map(guideTile)} />
        <More href={route.guidesHub()}>All travel guides</More>
      </Section>
      {about ? <Questions items={about.faqs} photo={local("/prototype/media/vancouver/image17.jpg", "A white and red lighthouse on a rocky point at the edge of the forest near Vancouver")} /> : null}
      {about ? (
        <Section>
          <div className="mb-9">
            <SectionHeader heading="Explore more of British Columbia" align="start" />
          </div>
          <Grid cols={2}>
            {["vancouver-island", "kootenay-rockies"].map((id) => getDestination(id)!).map((d) => (
              <li key={d.id}>
                <DestinationCard photo={d.hero!} title={d.name} text={d.summary} href={route.destination(d)} />
              </li>
            ))}
          </Grid>
        </Section>
      ) : null}
      <StayBand heading={stayAt(name)} lede="Vacation rentals, cabins and beautiful places to stay across British Columbia with ArcTrips Stays." photo={region.id === "mainland" ? region.hero : towns.flatMap((t) => activityPhotos(getTown(t.id)!.activities[0]))[2] ?? region.hero} href={STAYS_URL} cta="Find a stay" />
    </>
  );
}
