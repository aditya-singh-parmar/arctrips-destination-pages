/* A town, its things to do, one activity, planning and best time: the living map design (D-50), every town through
   the same code. */
import Image from "next/image";
import { Route } from "lucide-react";
import { ArticleBody, flow, renderBlocks } from "../../../../ds/components/Article";
import { ArrowLink } from "../../../../ds/components/Button";
import { DestinationCard } from "../../../../ds/components/Cards";
import { EmptyState } from "../../../../ds/components/Content";
import { Grid, Section, SectionHeader, Wrap } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { Explorer } from "../../../../ds/explore/Explorer";
import { Opening } from "../../../../ds/explore/Opening";
import { span } from "../../../../ds/explore/span";
import { activityById } from "../../_lib/catalog";
import { activityPhotos, getDestination, getGuide, guidesFor, itinerariesFor } from "../../_lib/content";
import { activityExplorer, hasMap, spotId, townExplorer, townSections, townSpots } from "../../_lib/explore";
import type { Destination, Place, Town, TownActivity } from "../../_lib/model";
import { activityTabs, trail } from "../../_lib/nav";
import { route } from "../../_lib/urls";
import { Actions, BookingPath, StayStrip, charter, stay, townActions } from "../Booking";
import { Beside, IconList, More, Pair, PhotoTiles, Questions, SeasonCards, TripCards, guideTile } from "../Parts";
import SeasonCalendar from "../SeasonCalendar";
import { Crumbs } from "../PageNav";

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/* What a month is like, from the town's own seasons: "Summer, June to August". */
const MONTH = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function says(town: Town): string[] {
  const covers = (h: string) => {
    const t = h.toLowerCase(), named = MONTH.flatMap((m, i) => (t.includes(m) ? [{ i, p: t.indexOf(m) }] : [])).sort((a, b) => a.p - b.p).map((x) => x.i), r = / to /.test(t) && named.length === 2;
    if (!r) return named;
    const out = [named[0]];
    while (out[out.length - 1] !== named[1]) out.push((out[out.length - 1] + 1) % 12);
    return out;
  };
  const periods = (town.seasons?.periods ?? []).map((p) => ({ on: covers(p.heading), text: p.text }));
  return MONTH.map((_, i) => periods.find((p) => p.on.includes(i))?.text ?? "");
}

/** Photographs not used higher on the page, one activity after another so that no section is all whales. */
function picker(town: Town) {
  const L = town.activities.map(activityPhotos), used = new Set<string>();
  const all = [...town.photos, ...Array.from({ length: Math.max(0, ...L.map((x) => x.length)) }, (_, i) => L.flatMap((x) => x.slice(i, i + 1))).flat()];
  return {
    use: (...p: (Photo | undefined)[]) => p.forEach((x) => x && used.add(x.src)),
    take(n: number): Photo[] {
      const L = all.filter((p) => !used.has(p.src)).slice(0, n);
      L.forEach((p) => used.add(p.src));
      return L;
    },
  };
}

/* ── Lists beside the map ─────────────────────────────────────────────────── */

function PlaceFigure({ p }: { p: Place }) {
  return (
    <figure data-p={spotId(p.activity, p.id)} className="lm-place">
      <div className="lm-pic">{p.photo ? <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(min-width: 860px) 300px, 50vw" /> : null}</div>
      <figcaption className="pt-3">
        <Name p={p} />
        {p.tag ? <p className="leading-[1.45] text-neutral-600">{p.tag}</p> : null}
      </figcaption>
    </figure>
  );
}
const Name = ({ p }: { p: Place }) => (
  <button type="button" className="lm-name" data-pin={spotId(p.activity, p.id)} disabled={!p.at}>
    {p.name}
  </button>
);
function PlaceRow({ p }: { p: Place }) {
  return (
    <li data-p={spotId(p.activity, p.id)} className="lm-row">
      {/* eslint-disable-next-line @next/next/no-img-element -- a 96px thumbnail in a flex row */}
      {p.photo ? <img src={p.photo.src} alt="" loading="lazy" /> : null}
      <div className="flex-1">
        <Name p={p} />
        {p.tag ? <p className="leading-[1.45] text-neutral-600">{p.tag}</p> : null}
      </div>
    </li>
  );
}

function ActivityGroup({ town, ta }: { town: Town; ta: TownActivity }) {
  const eat = ta.activity === "restaurants", photos = ta.places.filter((p) => p.photo), two = photos.slice(0, 2);
  const loose = two.length ? [] : activityPhotos(ta).slice(0, 2);
  const rest = ta.places.filter((p) => !two.includes(p)).sort((a, b) => Number(!!b.at) - Number(!!a.at) || Number(!!b.photo) - Number(!!a.photo)).slice(0, two.length ? 3 : 5);
  const guide = eat ? getGuide(`best-restaurants-in-${town.id}`) : undefined;
  const when = ta.best.length ? `Best ${span(ta.best)}` : "";
  return (
    <section data-g={ta.activity} id={ta.activity} className="lm-group">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h3 className="text-subheading">{ta.name}</h3>
        {when ? <span className="rounded-control bg-azure-100 px-2 py-0.5 text-small font-medium text-azure-800">{when}</span> : null}
      </div>
      {ta.intro ? <p className="mt-2 max-w-lede text-neutral-600">{ta.intro}</p> : null}
      {two.length ? (
        <div className={`lm-pair${two.length === 1 ? " one" : ""}`}>{two.map((p) => <PlaceFigure key={p.id} p={p} />)}</div>
      ) : loose.length ? (
        <div className={`lm-pair${loose.length === 1 ? " one" : ""}`}>
          {loose.map((p) => (
            <div key={p.src} className="lm-pic">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 860px) 300px, 50vw" />
            </div>
          ))}
        </div>
      ) : null}
      {rest.length ? <ul className="mt-4">{rest.map((p) => <PlaceRow key={p.id} p={p} />)}</ul> : null}
      {eat ? guide ? <p className="mt-2"><ArrowLink href={route.article(guide)} className="min-h-tap">{guide.title.split(":")[0]}</ArrowLink></p> : null : (
        <p className="mt-2">
          <ArrowLink href={route.activity(town.id, ta.activity)} className="min-h-tap">{`Explore ${lower(ta.name)}`}</ArrowLink>
        </p>
      )}
    </section>
  );
}

/* ── Town ─────────────────────────────────────────────────────────────────── */

export function TownPage({ town }: { town: Town }) {
  const pics = picker(town), { groups, spots } = townExplorer(town);
  const list = townSections(town);
  const tiles = town.activities.flatMap((ta) => {
    const L = activityPhotos(ta), photo = L[Math.min(1, L.length - 1)];
    return photo ? [{ id: ta.activity, name: ta.name, best: ta.best, good: ta.good, photo: { src: photo.src, alt: photo.alt } }] : [];
  });
  pics.use(...tiles.map((t) => t.photo), ...town.activities.flatMap((ta) => ta.places.filter((p) => p.photo).slice(0, 2).map((p) => p.photo)), ...town.seasonCards.map((c) => c.photo));
  const about = pics.take(4), way = pics.take(1)[0], ask = pics.take(1)[0] ?? town.hero;
  const trips = itinerariesFor(town.id), shown = trips.slice(0, trips.length >= 3 ? 3 : trips.length);
  const guides = guidesFor(town.id), mid = Math.min(3, list.length - 1);
  const near = town.nearby.map((id) => getDestination(id)).filter((d): d is Destination => !!d?.hero);
  const regionHref = town.parent === "vancouver-island" ? { label: "Change region", href: `${route.destination(getDestination("vancouver-island")!)}#map` } : { label: "All destinations", href: route.destinationsHub() };
  const questions = town.faqs.length ? town.faqs : town.planning;
  return (
    <>
      <Crumbs items={trail(town.id)} />
      <Opening crowds={town.seasons?.crowds ?? Array(12).fill(1)} says={says(town)} tiles={tiles}>
        <h1 className="text-display">{town.name}</h1>
        <p className="max-w-[44ch] text-body text-neutral-900">{town.standfirst}</p>
        <Actions items={townActions(town)} />
      </Opening>
      <Wrap>
        <div className="grid gap-3 border-t border-neutral-150 pt-section pb-6">
          <h2 className="text-heading">{`Find your way around ${town.name}`}</h2>
          <p className="max-w-lede text-neutral-600">The map follows as you read. Select a place to see where it is.</p>
        </div>
      </Wrap>
      <Explorer groups={groups} spots={spots} towns={townSpots(town.id)} where={regionHref} tabs={list.map((ta) => ({ id: ta.activity, label: ta.name, href: `#${ta.activity}` }))}>
        {list.flatMap((ta, i) => [i === mid ? <StayStrip key="stay" town={town} /> : null, <ActivityGroup key={ta.activity} town={town} ta={ta} />])}
      </Explorer>

      <Section ground="sunken" id="about">
        <Beside photos={about}>
          <SectionHeader heading={`Discover ${town.name}`} align="start" />
          <div className="flex flex-col gap-4 text-neutral-700">{town.why?.paras.map((p, i) => <p key={i}>{p}</p>)}</div>
          <div>
            <h3 className="mb-4 text-subheading">{`${town.name} at a glance`}</h3>
            <IconList items={town.glance} />
          </div>
        </Beside>
      </Section>

      {town.seasonCards.length ? (
        <Section id="when">
          <div className="mb-9">
            <SectionHeader heading={`When to go to ${town.name}`} lede={town.seasons?.intro} align="start" />
          </div>
          <SeasonCards cards={town.seasonCards} />
          <More href={route.bestTime(town.id)}>{`Best time to visit ${town.name}`}</More>
        </Section>
      ) : null}

      {town.getting ? (
        <Section ground="sunken" id="getting-there">
          <Beside photos={way ? [way] : []}>
            <SectionHeader heading={`Getting to ${town.name}`} lede={town.getting.text} align="start" />
            <IconList items={town.getting.ways} />
            {town.getting.guide && getGuide(town.getting.guide) ? <ArrowLink href={route.article(getGuide(town.getting.guide)!)}>{`Read the guide to getting to ${town.name}`}</ArrowLink> : null}
          </Beside>
        </Section>
      ) : null}

      {shown.length ? (
        <Section id="itineraries" className={town.getting ? undefined : "border-t border-neutral-150"}>
          <div className="mb-9">
            <SectionHeader heading="Plan your trip" lede="Itineraries we have already worked out, day by day." align="start" />
          </div>
          <TripCards trips={shown} />
          {trips.length > shown.length ? <More href={`${route.plan(town.id)}#itineraries`}>{`Every itinerary with ${town.name}`}</More> : null}
        </Section>
      ) : null}

      {guides.length ? (
        <Section id="guides" className="border-t border-neutral-150">
          <div className="mb-9">
            <SectionHeader heading={`${town.name} travel guides`} lede={`Local guides for making the most of your visit to ${town.name}.`} align="start" />
          </div>
          <PhotoTiles items={guides.map(guideTile)} />
        </Section>
      ) : null}

      <Questions heading={`Questions about visiting ${town.name}`} items={questions} photo={ask} />

      {near.length ? (
        <Section>
          <div className="mb-9">
            <SectionHeader heading="Nearby" align="start" />
          </div>
          <Grid cols={near.length === 2 ? 2 : 3}>
            {near.map((t) => (
              <li key={t.id}>
                <DestinationCard photo={t.hero!} title={t.name} text={t.standfirst} href={route.destination(t)} />
              </li>
            ))}
          </Grid>
        </Section>
      ) : null}
      <BookingPath town={town} />
    </>
  );
}

/** A place inside a town with a page of its own: Long Beach. */
export function AreaPage({ area }: { area: Destination }) {
  const parent = getDestination(area.parent!)! as Town;
  const beach = parent.activities.flatMap((ta) => ta.places.map((p) => ({ ta, p }))).filter((x) => x.p.name.startsWith(area.name));
  const photos = [area.hero!, ...beach.flatMap((x) => (x.p.photo ? [x.p.photo] : []))].filter((p, i, L) => L.findIndex((q) => q.src === p.src) === i);
  return (
    <>
      <Crumbs items={trail(area.id)} />
      <Section className="pt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">{area.name}</h1>
            <p className="max-w-lede text-neutral-900">{area.standfirst}</p>
            <Actions items={[stay(parent, `Find a stay in ${parent.name}`), { label: `Beaches in ${parent.name}`, href: route.activity(parent.id, "beaches") }]} />
          </div>
          <Pair photos={photos} />
        </div>
      </Section>
      {beach.map(({ ta, p }, i) => (
        <Section key={ta.activity} ground={i % 2 ? "paper" : "sunken"}>
          <Beside photos={[p.photo, ...activityPhotos(ta).filter((x) => x.src !== p.photo?.src)].filter((x): x is Photo => !!x).slice(0, 1)}>
            <SectionHeader heading={`${ta.name} at ${area.name}`} align="start" />
            <div className={flow}>{renderBlocks(p.blocks)}</div>
            <ArrowLink href={route.activity(parent.id, ta.activity)}>{`${ta.name} in ${parent.name}`}</ArrowLink>
          </Beside>
        </Section>
      ))}
      <BookingPath town={parent} />
    </>
  );
}

/* ── One activity ─────────────────────────────────────────────────────────── */

export function ActivityPage({ town, ta }: { town: Town; ta: TownActivity }) {
  const activity = activityById.get(ta.activity)!, map = hasMap(ta), all = activityPhotos(ta);
  const trees = ta.activity === "trees", title = trees ? `Giant trees near ${town.name}` : `${ta.name} in ${town.name}`;
  /* The opening borrows two photographs from the end of the list, so the first places keep theirs. */
  const duo = all.length > 4 ? all.slice(-2) : all.slice(0, 2);
  const row = ta.best.length ? `Best ${span(ta.best)}.` : "";
  const note = town.seasons?.rows.find((r) => r.best.join() === ta.best.join() && ta.best.length)?.note;
  const i = town.activities.indexOf(ta), next = town.activities[(i + 1) % town.activities.length];
  const actions = [ta.activity === "fishing" ? charter : stay(town, `Find a stay in ${town.name}`), ...(activity.booking === "coming-soon" ? [{ label: `Book ${lower(ta.name)}`, href: "#book" }] : []), ...(ta.activity === "fishing" ? [stay(town, `Find a stay in ${town.name}`)] : [])];
  const guides = guidesFor(town.id).filter((g) => new RegExp(ta.activity === "hiking" ? "trail|hik" : ta.activity.split("-")[0], "i").test(g.title));
  /* Places without a position (a species, a tour) read as the article does. */
  const loose = map ? [] : ta.groups.flatMap((g) => [...(g.title ? [{ type: "heading" as const, level: 2 as const, text: g.title }] : []), ...g.places.flatMap((p) => [{ type: "heading" as const, level: g.title ? (3 as const) : (2 as const), text: p.name }, ...(p.photo ? [{ type: "figure" as const, photo: p.photo }] : []), ...p.blocks])]);
  return (
    <>
      <Crumbs items={trail(town.id, [{ label: "Things to do", href: route.thingsToDo(town.id) }, { label: ta.name }])} />
      <Section className="pt-6 pb-8">
        <div className={duo.length ? "grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14" : ""}>
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">{title}</h1>
            {ta.intro ? <p className="max-w-lede text-neutral-900">{ta.intro}</p> : null}
            {row || note ? <p className="max-w-measure text-neutral-600">{[row, note].filter(Boolean).join(" ")}</p> : null}
            <Actions items={actions} />
          </div>
          <Pair photos={duo} />
        </div>
      </Section>
      {map ? (
        <Explorer each {...activityExplorer(town, ta)} towns={townSpots(town.id)} tabs={activityTabs(town.id)} current={ta.activity}>
          <div className="lm-fulls pb-14">
            {ta.groups.flatMap((g, k) => [
              g.title ? <h2 key={g.title} className={`text-heading ${k ? "border-t border-neutral-150 pt-10" : ""} pb-7`}>{g.title}</h2> : null,
              ...g.places.map((p) => (
                <article key={p.id} id={p.id} data-p={spotId(p.activity, p.id)} className="lm-full">
                  {p.photo ? (
                    <div className="lm-pic">
                      <Image src={p.photo.src} alt={p.photo.alt} fill sizes="(min-width: 860px) 600px, 100vw" />
                    </div>
                  ) : null}
                  <div>
                    {g.title ? <h3 className="text-subheading">{p.name}</h3> : <h2 className="text-subheading">{p.name}</h2>}
                    <div className={`${flow} mt-3`}>{renderBlocks(p.blocks, { base: 3 })}</div>
                  </div>
                </article>
              )),
            ])}
            <StayStrip town={town} />
          </div>
        </Explorer>
      ) : (
        <Explorerless tabs={activityTabs(town.id)} current={ta.activity} />
      )}
      {loose.length || ta.sections.length ? (
        <Section className={map ? "border-t border-neutral-150" : undefined}>
          <ArticleBody blocks={[...loose, ...ta.sections]} />
          {map ? null : (
            <div className="mx-auto mt-12 max-w-[720px]">
              <StayStrip town={town} />
            </div>
          )}
        </Section>
      ) : null}
      {guides.length ? (
        <Section className="border-t border-neutral-150">
          <div className="mb-9">
            <SectionHeader heading="Read next" align="start" />
          </div>
          <PhotoTiles items={guides.slice(0, 4).map(guideTile)} />
        </Section>
      ) : null}
      <Wrap className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-neutral-150 py-8">
        <ArrowLink href={route.destination(town)}>{`Back to ${town.name}`}</ArrowLink>
        {next !== ta ? <ArrowLink href={route.activity(town.id, next.activity)}>{`Next: ${lower(next.name)}`}</ArrowLink> : null}
      </Wrap>
      <Questions heading={`Questions about ${trees ? "the giant trees" : `${lower(ta.name)} in ${town.name}`}`} items={ta.faqs} photo={all.at(-3) ?? all[0]} />
      <BookingPath town={town} activity={ta.activity} photo={all[2] ?? town.hero} />
    </>
  );
}

/* The same row of activities, for a page without a map. */
function Explorerless({ tabs, current }: { tabs: { id: string; label: string; href: string }[]; current: string }) {
  return (
    <div className="lm-tools">
      <div className="mx-auto max-w-wrap px-gutter">
        <nav aria-label="Things to do" className="lm-tabs">
          <ul>
            {tabs.map((t) => (
              <li key={t.id}>
                <a href={t.href} aria-current={t.id === current ? "page" : undefined}>{t.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

/* ── Things to do ─────────────────────────────────────────────────────────── */

export function ThingsToDoPage({ town }: { town: Town }) {
  const questions = town.activities.flatMap((ta) => ta.faqs.slice(0, 2));
  return (
    <>
      <Crumbs items={trail(town.id, [{ label: "Things to do" }])} />
      <Section className="pt-6 pb-10">
        <div className="flex flex-col gap-4">
          <h1 className="text-display">{`Things to do in ${town.name}`}</h1>
          <p className="max-w-lede text-neutral-600">{`What people come to ${town.name} for, one activity at a time.`}</p>
          <Actions items={townActions(town).filter((a) => a.label !== "Things to do")} />
        </div>
      </Section>
      <Section flush="top">
        <PhotoTiles tall items={town.activities.flatMap((ta) => (activityPhotos(ta)[0] ? [{ title: ta.name, meta: ta.best.length ? `Best ${span(ta.best)}` : undefined, text: ta.intro, photo: activityPhotos(ta)[0], href: route.activity(town.id, ta.activity) }] : []))} />
        {town.activities.some((ta) => !activityPhotos(ta)[0]) ? (
          <ul className="mt-8">
            {town.activities.filter((ta) => !activityPhotos(ta)[0]).map((ta) => (
              <li key={ta.activity} className="border-t border-neutral-150 py-4">
                <ArrowLink href={route.activity(town.id, ta.activity)}>{ta.name}</ArrowLink>
                {ta.intro ? <p className="text-neutral-600">{ta.intro}</p> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>
      <Questions heading={`Questions about things to do in ${town.name}`} items={questions} photo={town.hero} schema={false} />
      <BookingPath town={town} />
    </>
  );
}

/* ── Plan and best time ───────────────────────────────────────────────────── */

export function PlanPage({ town }: { town: Town }) {
  const trips = itinerariesFor(town.id), guides = guidesFor(town.id);
  return (
    <>
      <Crumbs items={trail(town.id, [{ label: "Plan your trip" }])} />
      <Section className="pt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">{`Plan a trip to ${town.name}`}</h1>
            <p className="max-w-lede text-neutral-600">When to come, how long to stay, and the questions people ask before they book.</p>
            <Actions items={[stay(town, `Find a stay in ${town.name}`), { label: "Best time to visit", href: route.bestTime(town.id) }]} />
          </div>
          <Pair photos={[town.hero!, ...town.activities.flatMap(activityPhotos).slice(0, 1)]} />
        </div>
      </Section>
      <Section id="itineraries" className="border-t border-neutral-150">
        <div className="mb-9">
          <SectionHeader heading="Itineraries" lede={trips.length ? `Day by day plans that include ${town.name}.` : undefined} align="start" />
        </div>
        {trips.length ? <TripCards trips={trips} /> : <EmptyState icon={Route} level={3} heading={`No itinerary includes ${town.name} yet`} body="The province-wide trips may still pass close by." action={{ label: "All itineraries", href: route.itineraries() }} />}
      </Section>
      {guides.length ? (
        <Section id="guides" className="border-t border-neutral-150">
          <div className="mb-9">
            <SectionHeader heading="Travel guides" align="start" />
          </div>
          <PhotoTiles items={guides.map(guideTile)} />
        </Section>
      ) : null}
      <Questions heading={`Planning questions about ${town.name}`} items={town.planning} photo={town.activities.flatMap(activityPhotos)[3] ?? town.hero} />
      <BookingPath town={town} />
    </>
  );
}

export function BestTimePage({ town }: { town: Town }) {
  const s = town.seasons!;
  return (
    <>
      <Crumbs items={trail(town.id, [{ label: "Plan your trip", href: route.plan(town.id) }, { label: "Best time to visit" }])} />
      <Section className="pt-6 pb-10">
        <div className="flex flex-col gap-4">
          <h1 className="text-display">{`Best time to visit ${town.name}`}</h1>
          <p className="max-w-lede text-neutral-600">{s.intro}</p>
          <Actions items={[stay(town, `Find a stay in ${town.name}`)]} />
        </div>
      </Section>
      <Section flush="top">
        <SeasonCalendar seasons={s} />
      </Section>
      <Section ground="sunken">
        <div className="mb-9">
          <SectionHeader heading={s.heading} align="start" />
        </div>
        {town.seasonCards.length ? (
          <SeasonCards cards={town.seasonCards} />
        ) : (
          <div className="flex max-w-measure flex-col gap-8">
            {s.periods.map((p) => (
              <div key={p.heading}>
                <h3 className="text-subheading">{p.heading}</h3>
                <p className="mt-2 text-neutral-700">{p.text}</p>
              </div>
            ))}
          </div>
        )}
      </Section>
      <BookingPath town={town} />
    </>
  );
}
