/* A town, its things to do, one activity, planning and best time: the living map design (D-50), every town through
   the same code. */
import Image from "next/image";
import { Plus, Route } from "lucide-react";
import { ArticleBody, flow, renderBlocks, type ArticleBlock } from "../../../../ds/components/Article";
import { ArrowLink } from "../../../../ds/components/Button";
import { DestinationCard } from "../../../../ds/components/Cards";
import { EmptyState } from "../../../../ds/components/Content";
import { Grid, Section, SectionHeader, Wrap } from "../../../../ds/components/Section";
import type { Photo } from "../../../../ds/cx";
import { Explorer } from "../../../../ds/explore/Explorer";
import { Opening } from "../../../../ds/explore/Opening";
import { span } from "../../../../ds/explore/span";
import { activityById, tabName } from "../../_lib/catalog";
import { activityPhotos, getDestination, getGuide, guidesFor, itinerariesFor } from "../../_lib/content";
import { activityExplorer, hasMap, spotId, townExplorer, townSections, townSpots } from "../../_lib/explore";
import type { Article, Destination, Place, Town, TownActivity } from "../../_lib/model";
import { activityTabs, trail } from "../../_lib/nav";
import { route } from "../../_lib/urls";
import { Actions, BookingPath, StayStrip, charter, stay, townActions, inPlace, placeName } from "../Booking";
import { Beside, IconList, More, Pair, PhotoTiles, Questions, Reasons, SeasonCards, TripCards, guideTile, townGuides } from "../Parts";
import SeasonCalendar, { ActivityCalendar } from "../SeasonCalendar";
import { Crumbs } from "../PageNav";

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/* What a month is like, from the town's own seasons: "Summer, June to August". */
const MONTH = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
export function says(town: Town): string[] {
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
    const L = activityPhotos(ta), photo = town.photoOf[ta.activity] ?? town.pairs[ta.activity]?.[0] ?? L[Math.min(1, L.length - 1)];
    return photo ? [{ id: ta.activity, name: ta.name, best: ta.best, good: ta.good, photo: { src: photo.src, alt: photo.alt } }] : [];
  });
  pics.use(...tiles.map((t) => t.photo), town.photoOf.getting, ...town.activities.flatMap((ta) => (ta.places.some((p) => p.photo) ? ta.places.flatMap((p) => p.photo ?? []) : activityPhotos(ta)).slice(0, 5)), ...town.seasonCards.map((c) => c.photo), ...(town.go?.reasons ?? []).map((r) => r.photo), ...town.best.map((b) => b.photo));
  const trips = itinerariesFor(town.id), shown = trips.slice(0, 3), guides = guidesFor(town.id).filter((a) => a.slug !== "wildlife-tours-in-tofino");
  pics.use(town.hero, ...shown.map((t) => t.hero), ...guides.map((g) => g.hero), ...town.nearby.map((id) => getDestination(id)?.hero));
  const about = pics.take(4), way = town.photoOf.getting ?? pics.take(1)[0], ask = pics.take(1)[0];
  const mid = Math.min(3, list.length - 1);
  const near = town.nearby.map((id) => getDestination(id)).filter((d): d is Destination => !!d?.hero);
  const regionHref = town.parent === "vancouver-island" ? { label: "Change region", href: `${route.destination(getDestination("vancouver-island")!)}#map` } : { label: "All destinations", href: route.destinationsHub() };
  const questions = town.faqs.length ? town.faqs : town.planning;
  return (
    <>
      <Crumbs items={trail(town.id)} />
      <Opening crowds={town.seasons?.crowds ?? Array(12).fill(1)} says={says(town)} tiles={tiles}>
        <h1 className="text-display">{town.name}</h1>
        <p className="max-w-[52ch] text-body text-neutral-900">{town.standfirst}</p>
        <p className="max-w-[60ch] text-neutral-700">{town.why?.paras[0]}</p>
        <Actions items={townActions(town)} />
      </Opening>
      <Wrap>
        <div className="grid gap-3 border-t border-neutral-150 pt-10 pb-6">
          <h2 className="text-heading">{`Find your way around ${placeName(town.name)}`}</h2>
          <p className="max-w-lede text-neutral-600">The map follows as you read. Select a place to see where it is.</p>
        </div>
      </Wrap>
      <Explorer groups={groups} spots={spots} towns={townSpots(town.id)} where={regionHref} tabs={list.map((ta) => ({ id: ta.activity, label: tabName(ta.activity, ta.name), href: `#${ta.activity}` }))}>
        {list.flatMap((ta, i) => [i === mid ? <StayStrip key="stay" town={town} /> : null, <ActivityGroup key={ta.activity} town={town} ta={ta} />])}
      </Explorer>

      <Section ground="sunken" id="about">
        <Beside photos={about}>
          <SectionHeader heading={`Discover ${placeName(town.name)}`} align="start" />
          <div className="flex flex-col gap-4 text-neutral-700">{town.why?.paras.slice(1).map((p, i) => <p key={i}>{p}</p>)}</div>
          <div>
            <h3 className="mb-4 text-subheading">{`${town.name} at a glance`}</h3>
            <IconList items={town.glance} />
          </div>
        </Beside>
      </Section>

      {town.go ? (
        <Section id="why-go">
          <div className="mb-9">
            <SectionHeader heading={`Why go to ${placeName(town.name)}`} lede={town.go.lede} align="start" />
          </div>
          <Reasons items={town.go.reasons} />
        </Section>
      ) : null}

      {town.best.length ? (
        <Section id="best-places" className="border-t border-neutral-150">
          <div className="mb-9">
            <SectionHeader heading={`Best places to visit in ${placeName(town.name)}`} lede="Where to start, if it is your first time." align="start" />
          </div>
          <PhotoTiles items={town.best.map((b) => ({ title: b.name, photo: b.photo, href: b.guide ? route.article(getGuide(b.guide)!) : `${route.activity(town.id, b.activity!)}${b.place ? `#${b.place}` : ""}` }))} />
        </Section>
      ) : null}

      {town.seasonCards.length ? (
        <Section id="when" ground="sunken">
          <div className="mb-9">
            <SectionHeader heading={`When to go to ${placeName(town.name)}`} lede={town.seasons?.intro} align="start" />
          </div>
          <SeasonCards cards={town.seasonCards} />
          <div className="mt-12">
            <SeasonCalendar seasons={town.seasons!} level={3} />
          </div>
          <More href={route.bestTime(town.id)}>{`Best time to visit ${town.name}`}</More>
        </Section>
      ) : null}

      {town.getting ? (
        <Section id="getting-there">
          <Beside photos={way ? [way] : []}>
            <SectionHeader heading={`Getting to ${placeName(town.name)}`} lede={town.getting.text} align="start" />
            <IconList items={town.getting.ways} />
            {town.getting.guide && getGuide(town.getting.guide) ? <ArrowLink href={route.article(getGuide(town.getting.guide)!)}>{`Read the guide to getting to ${placeName(town.name)}`}</ArrowLink> : null}
          </Beside>
        </Section>
      ) : null}

      {shown.length ? (
        <Section id="itineraries" ground="sunken">
          <div className="mb-9">
            <SectionHeader heading="Plan your trip" lede="Itineraries we have already worked out, day by day." align="start" />
          </div>
          <TripCards trips={shown} />
          {trips.length > shown.length ? <More href={`${route.plan(town.id)}#itineraries`}>{`Every itinerary with ${placeName(town.name)}`}</More> : null}
        </Section>
      ) : null}

      {guides.length ? (
        <Section id="guides">
          <div className="mb-9">
            <SectionHeader heading={`${town.name} travel guides`} lede={`Local guides for making the most of your visit to ${placeName(town.name)}.`} align="start" />
          </div>
          <PhotoTiles items={townGuides(town, guides)} />
        </Section>
      ) : null}

      <Questions heading={`Questions about visiting ${placeName(town.name)}`} items={questions} photo={ask} />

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
      {beach.flatMap(({ ta, p }, i) => [
        i === 1 ? <Wrap key="stay" className="pt-10"><StayStrip town={parent} /></Wrap> : null,
        <Section key={ta.activity} ground={i % 2 ? "paper" : "sunken"}>
          <Beside photos={[p.photo, ...activityPhotos(ta).filter((x) => x.src !== p.photo?.src)].filter((x): x is Photo => !!x).slice(0, 1)}>
            <SectionHeader heading={`${ta.name} at ${area.name}`} align="start" />
            <div className={flow}>{renderBlocks(p.blocks)}</div>
            <ArrowLink href={route.activity(parent.id, ta.activity)}>{`${ta.name} in ${parent.name}`}</ArrowLink>
          </Beside>
        </Section>,
      ])}
      <BookingPath town={parent} />
    </>
  );
}

/** A place's text without a photograph right at its top, where its own already stands. */
const second = (p: Place) => (p.photo && p.blocks[0]?.type === "figure" && p.blocks[0].photo.src !== p.photo.src ? p.blocks[0].photo : undefined);
const own = (p: Place) => (p.photo && p.blocks[0]?.type === "figure" ? p.blocks.slice(1) : p.blocks);

/* Which guides belong under an activity, by their titles. */
const READ: Record<string, RegExp> = { hiking: /trail|hik/i, "whale-watching": /whale|wildlife/i, "bear-watching": /whale|wildlife/i, surfing: /surf|winter/i, "storm-watching": /storm|winter/i, landmarks: /historic|butchart|scenic/i, "arts-and-history": /historic|free things/i, birding: /bird|scenic/i, beaches: /beach|free things/i };

/* ── One activity ─────────────────────────────────────────────────────────── */

/** What a place is, then the rest: a long account of what to see, tips and times folds behind one line. */
function PlaceText({ blocks, name, after }: { blocks: ArticleBlock[]; name: string; after: number }) {
  const at = blocks.findIndex((b) => b.type === "heading"), rest = at < 0 ? [] : blocks.slice(at);
  const long = rest.reduce((n, b) => n + (b.type === "list" ? b.items.join("").length : "text" in b ? b.text.length : 0), 0) > 1400;
  if (!long) return <div className={`${flow} mt-3`}>{renderBlocks(blocks, { base: 3, after })}</div>;
  return (
    <>
      <div className={`${flow} mt-3`}>{renderBlocks(blocks.slice(0, at), { base: 3, after })}</div>
      <details data-more className="group/more mt-4">
        <summary className="flex min-h-tap cursor-pointer items-center justify-between gap-4 font-semibold text-azure-700 hover:text-azure-800 [&::-webkit-details-marker]:hidden">
          <span>What to see, tips and best times<span className="sr-only">{` for ${name}`}</span></span>
          <Plus aria-hidden size={20} strokeWidth={1.75} className="shrink-0 transition-transform group-open/more:rotate-45 motion-reduce:transition-none" />
        </summary>
        <div className={`${flow} pt-3`}>{renderBlocks(rest, { base: 3, after })}</div>
      </details>
    </>
  );
}

export function ActivityPage({ town, ta }: { town: Town; ta: TownActivity }) {
  const activity = activityById.get(ta.activity)!, map = hasMap(ta), all = activityPhotos(ta);
  const trees = ta.activity === "trees", title = trees ? `Giant trees near ${placeName(town.name)}` : `${ta.name} ${inPlace(town.name)}`;
  /* The opening has photographs of its own; a town without them borrows from the end of the list. */
  const chosen = town.pairs[ta.activity] ?? (all.length > 4 ? all.slice(-2) : all.slice(0, 1)), duo = ta.hero ? [ta.hero, ...chosen.filter((p) => p.src !== ta.hero!.src)].slice(0, 2) : chosen;
  const i = town.activities.indexOf(ta), shown = new Set([...duo, ...all].map((p) => p.src)), ask = town.photos.filter((p) => !shown.has(p.src))[i % Math.max(1, town.photos.length)] ?? (town.photos.length ? undefined : all.at(-3));
  /* The stay stands before the group nearest the middle, or at the foot of a list without groups. */
  const count = ta.groups.map((g) => g.places.length), all0 = count.reduce((a, b) => a + b, 0), before = (k: number) => count.slice(0, k).reduce((a, b) => a + b, 0);
  const mid = ta.groups.length > 1 && all0 > 8 ? ta.groups.map((_, k) => k).slice(1).sort((a, b) => Math.abs(before(a) - all0 / 2) - Math.abs(before(b) - all0 / 2))[0] : 0;
  const row = ta.best.length ? `Best ${span(ta.best)}.` : "";
  const note = ta.note;
  const next = town.activities[(i + 1) % town.activities.length];
  const actions = [ta.activity === "fishing" ? charter : stay(town, `Find a stay ${inPlace(town.name)}`), ...(activity.booking === "coming-soon" ? [{ label: `Book ${lower(ta.name)}`, href: "#book" }] : []), ...(ta.activity === "fishing" ? [stay(town, `Find a stay ${inPlace(town.name)}`)] : [])];
  const about = (g: Article) => (READ[ta.activity] ?? new RegExp(ta.activity.split("-")[0], "i")).test(g.title), all4 = guidesFor(town.id).filter((a) => a.slug !== "wildlife-tours-in-tofino");
  const guides = [...all4.filter(about), ...all4.filter((g) => !about(g))];
  /* Places without a position (a species, a tour) read as the article does. */
  const loose = map ? [] : ta.groups.flatMap((g) => [...(g.title ? [{ type: "heading" as const, level: 2 as const, text: g.title }] : []), ...g.intro, ...g.places.flatMap((p) => [{ type: "heading" as const, level: g.title ? (3 as const) : (2 as const), text: p.name }, ...(p.photo ? [{ type: "figure" as const, photo: p.photo }] : []), ...(second(p) ? [{ type: "figure" as const, photo: second(p)! }] : []), ...own(p)])]);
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
              k > 0 && k === mid ? <StayStrip key="stay" town={town} /> : null,
              g.title ? <h2 key={g.title} className={`text-heading ${k ? "border-t border-neutral-150 pt-10" : ""} ${g.intro.length ? "pb-4" : "pb-7"}`}>{g.title}</h2> : null,
              g.intro.length ? <div key={`${g.title}-intro`} className={`lm-span ${flow} pb-7`}>{renderBlocks(g.intro, { base: 3 })}</div> : null,
              ...g.places.map((p) => (
                <article key={p.id} id={p.id} data-p={spotId(p.activity, p.id)} className="lm-full">
                  {p.photo ? (
                    <div className={second(p) ? "grid grid-cols-2 gap-3" : undefined}>
                      {[p.photo, second(p)].map((x) => (x ? (
                        <div key={x.src} className="lm-pic">
                          <Image src={x.src} alt={x.alt} fill sizes="(min-width: 860px) 600px, 100vw" />
                        </div>
                      ) : null))}
                    </div>
                  ) : null}
                  <div>
                    {g.title ? <h3 className="text-subheading">{p.name}</h3> : <h2 className="text-subheading">{p.name}</h2>}
                    <PlaceText blocks={own(p)} name={p.name} after={g.title ? 3 : 2} />
                  </div>
                </article>
              )),
            ])}
            {mid ? null : <StayStrip town={town} />}
          </div>
        </Explorer>
      ) : (
        <Explorerless tabs={activityTabs(town.id)} current={ta.activity} />
      )}
      {town.seasons && ta.best.length ? (
        <Section ground="sunken" id="when">
          <div className="mb-9">
            <SectionHeader heading={`When to go ${trees ? "to see the giant trees" : `for ${lower(ta.name)} ${inPlace(town.name)}`}`} align="start" />
          </div>
          <ActivityCalendar seasons={town.seasons} name={tabName(ta.activity, ta.name)} best={ta.best} good={ta.good} note={ta.note} />
        </Section>
      ) : null}
      {loose.length || ta.sections.length ? (
        <Section>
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
        <ArrowLink href={route.destination(town)}>{`Back to ${placeName(town.name)}`}</ArrowLink>
        {next !== ta ? <ArrowLink href={route.activity(town.id, next.activity)}>{`Next: ${lower(next.name)}`}</ArrowLink> : null}
      </Wrap>
      <Questions heading={`Questions about ${trees ? "the giant trees" : `${lower(ta.name)} ${inPlace(town.name)}`}`} items={ta.faqs} photo={ask} />
      <BookingPath town={town} activity={ta.activity} />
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
  const asked = new Set<string>(), questions = town.activities.flatMap((ta) => ta.faqs.filter((f) => !asked.has(f.question) && asked.add(f.question)).slice(0, 2)), pics = picker(town), lead = (ta: TownActivity) => town.pairs[ta.activity]?.[0] ?? town.photoOf[ta.activity] ?? activityPhotos(ta)[0];
  pics.use(town.hero, ...town.activities.map(lead));
  return (
    <>
      <Crumbs items={trail(town.id, [{ label: "Things to do" }])} />
      <Section className="pt-6 pb-10">
        <div className="flex flex-col gap-4">
          <h1 className="text-display">{`Things to do ${inPlace(town.name)}`}</h1>
          <p className="max-w-lede text-neutral-600">{`What people come to ${placeName(town.name)} for, one activity at a time.`}</p>
          <Actions items={townActions(town).filter((a) => a.label !== "Things to do")} />
        </div>
      </Section>
      <Section flush="top">
        <PhotoTiles tall items={town.activities.flatMap((ta) => (lead(ta) ? [{ title: ta.name, meta: ta.best.length ? `Best ${span(ta.best)}` : undefined, text: ta.intro, photo: lead(ta), href: route.activity(town.id, ta.activity) }] : []))} />
        {town.activities.some((ta) => !lead(ta)) ? (
          <ul className="mt-8">
            {town.activities.filter((ta) => !lead(ta)).map((ta) => (
              <li key={ta.activity} className="border-t border-neutral-150 py-4">
                <ArrowLink href={route.activity(town.id, ta.activity)}>{ta.name}</ArrowLink>
                {ta.intro ? <p className="text-neutral-600">{ta.intro}</p> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </Section>
      <Wrap>
        <StayStrip town={town} />
      </Wrap>
      <Questions heading={`Questions about things to do ${inPlace(town.name)}`} items={questions} photo={pics.take(1)[0]} schema={false} />
      <BookingPath town={town} />
    </>
  );
}

/* ── Plan and best time ───────────────────────────────────────────────────── */

export function PlanPage({ town }: { town: Town }) {
  const trips = itinerariesFor(town.id), guides = guidesFor(town.id).filter((a) => a.slug !== "wildlife-tours-in-tofino"), pics = picker(town);
  /* Many trips and no guides after them: the stay stands between two rows of trips. */
  const split = !guides.length && trips.length > 8 ? 6 : 0;
  pics.use(town.hero, ...trips.map((t) => t.hero), ...guides.map((g) => g.hero));
  const [one, two, ask, end] = pics.take(4);
  return (
    <>
      <Crumbs items={trail(town.id, [{ label: "Plan your trip" }])} />
      <Section className="pt-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="flex flex-col justify-center gap-4">
            <h1 className="text-display">{`Plan a trip to ${placeName(town.name)}`}</h1>
            <p className="max-w-lede text-neutral-600">When to come, how long to stay, and the questions people ask before they book.</p>
            <Actions items={[stay(town, `Find a stay ${inPlace(town.name)}`), { label: "Best time to visit", href: route.bestTime(town.id) }]} />
          </div>
          <Pair photos={[one, two].filter(Boolean)} />
        </div>
      </Section>
      <Section id="itineraries" className="border-t border-neutral-150">
        <div className="mb-9">
          <SectionHeader heading="Itineraries" lede={trips.length ? `Day by day plans that include ${town.name}.` : undefined} align="start" />
        </div>
        {split ? (
          <>
            <TripCards trips={trips.slice(0, split)} />
            <div className="my-11 [&>aside]:mb-0"><StayStrip town={town} /></div>
            <TripCards trips={trips.slice(split)} />
          </>
        ) : trips.length ? <TripCards trips={trips} /> : <EmptyState icon={Route} level={3} heading={`No itinerary includes ${town.name} yet`} body="The province-wide trips may still pass close by." action={{ label: "All itineraries", href: route.itineraries() }} />}
      </Section>
      {split ? null : (
        <Wrap className="pb-section [&>aside]:mb-0">
          <StayStrip town={town} />
        </Wrap>
      )}
      {guides.length ? (
        <Section id="guides" className="border-t border-neutral-150">
          <div className="mb-9">
            <SectionHeader heading="Travel guides" align="start" />
          </div>
          <PhotoTiles items={townGuides(town, guides)} />
        </Section>
      ) : null}
      <Questions heading={`Planning questions about ${placeName(town.name)}`} items={town.planning} photo={ask} />
      <BookingPath town={town} photo={end} />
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
          <h1 className="text-display">{`Best time to visit ${placeName(town.name)}`}</h1>
          <p className="max-w-lede text-neutral-600">{s.intro}</p>
          <Actions items={[stay(town, `Find a stay ${inPlace(town.name)}`)]} />
        </div>
      </Section>
      <Section flush="top">
        <SeasonCalendar seasons={s} />
        <div className="mt-10 [&>aside]:mb-0">
          <StayStrip town={town} />
        </div>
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
