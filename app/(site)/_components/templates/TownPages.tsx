/* Town, area, Things to do, activity, Plan your trip and Best time: one layout each, every town through the same code. */
import { BookOpen, Route } from "lucide-react";
import { ArrowLink, ButtonLink } from "../../../../ds/components/Button";
import { DestinationCard } from "../../../../ds/components/Cards";
import { Accordion, EmptyState, FactGrid, Faq } from "../../../../ds/components/Content";
import { PageIntro, SplitHero } from "../../../../ds/components/Hero";
import { Grid, Section, SectionHeader } from "../../../../ds/components/Section";
import { activityById } from "../../_lib/catalog";
import { allArticles, getDestination, getTown, itinerariesFor } from "../../_lib/content";
import type { Destination, Town, TownActivity } from "../../_lib/model";
import { activityTabs, planTabs, trail, townTabs } from "../../_lib/nav";
import { pageFor } from "../../_lib/pages";
import { route, staysIn } from "../../_lib/urls";
import BookingPath from "../BookingPath";
import PageNav from "../PageNav";
import { PlaceCard, PlaceRow } from "../Places";
import SeasonCalendar from "../SeasonCalendar";
import { Locator } from "../../../../ds/map/Locator";
import { placeByName } from "../../../../ds/map/island";

/* Island towns whose name is not a place on the Discover Vancouver Island map: the map's own place, or the town's
   real position (lat, lon). */
const ON_MAP: Record<string, string | { lat: number; lon: number }> = {
  "Comox Valley": "Comox",
  Nanoose: { lat: 49.27, lon: -124.2 },
  "Saanich and Oak Bay": { lat: 48.45, lon: -123.33 },
  "Shawnigan Lake": { lat: 48.65, lon: -123.63 },
};
function TownLocator({ town }: { town: Town }) {
  const alias = ON_MAP[town.name];
  const name = typeof alias === "string" ? alias : town.name;
  const at = typeof alias === "object" ? alias : undefined;
  if (!at && !placeByName(name)) return null;
  return (
    <div className="flex flex-col gap-3">
      <Locator place={name} at={at} caption={`${town.name} on Vancouver Island`} />
      <ArrowLink href={`${route.destination(getDestination("vancouver-island")!)}#destinations`}>See every place on the island map</ArrowLink>
    </div>
  );
}

const TOP = 6; // D-20: top 6 places per activity on the town's Things to do page

const activityName = (id: string) => activityById.get(id)?.name ?? id;
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function Nearby({ ids }: { ids: string[] }) {
  const towns = ids.map((id) => getDestination(id)).filter((d): d is Destination => Boolean(d?.hero));
  if (!towns.length) return null;
  return (
    <Section className="border-t border-neutral-150">
      <div className="flex flex-col gap-8">
        <SectionHeader heading="Nearby" align="start" />
        <Grid cols={3}>
          {towns.map((t) => (
            <li key={t.id}>
              <DestinationCard photo={t.hero!} title={t.name} text={t.summary ?? t.standfirst} href={route.destination(t)} aspect="aspect-4/3" />
            </li>
          ))}
        </Grid>
      </div>
    </Section>
  );
}

/* ── Town overview ────────────────────────────────────────────────────────── */

export function TownPage({ town }: { town: Town }) {
  const trips = itinerariesFor(town.id).slice(0, 3);
  return (
    <>
      <PageNav label={town.name} trail={trail(town.id)} tabs={townTabs(town.id)} current="overview" />
      <SplitHero
        heading={town.name}
        lede={town.standfirst!}
        photo={town.hero!}
        below={
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={staysIn(town.id)} variant="primary" external>
              {`Find a stay in ${town.name}`}
            </ButtonLink>
            {town.activities.length ? (
              <ButtonLink href={route.thingsToDo(town.id)} variant="secondary">
                Things to do
              </ButtonLink>
            ) : null}
          </div>
        }
      />
      {town.why ? (
        <Section className="border-t border-neutral-150">
          <div className="flex flex-col gap-12">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
              <div className="flex max-w-measure flex-col gap-6">
                <SectionHeader heading={town.why.heading} align="start" />
                {town.why.paras.map((p, i) => (
                  <p key={i} className="text-body text-neutral-800">
                    {p}
                  </p>
                ))}
              </div>
              <TownLocator town={town} />
            </div>
            <FactGrid items={town.why.facts} />
          </div>
        </Section>
      ) : null}
      {town.seasons ? (
        <Section ground="sunken">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader heading="When to go" lede={town.seasons.intro} align="start" />
              <ArrowLink href={route.bestTime(town.id)}>{`Best time to visit ${town.name}`}</ArrowLink>
            </div>
            <SeasonCalendar seasons={town.seasons} />
          </div>
        </Section>
      ) : null}
      {town.activities.length ? (
        <Section>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader heading={`Things to do in ${town.name}`} align="start" />
              <ArrowLink href={route.thingsToDo(town.id)}>All things to do</ArrowLink>
            </div>
            <Grid cols={3}>
              {town.activities.map((ta) => {
                const lead = ta.places.find((p) => p.photo) ?? ta.places[0];
                return lead?.photo ? (
                  <li key={ta.activity}>
                    <DestinationCard photo={lead.photo} title={activityName(ta.activity)} text={ta.intro} href={route.activity(town.id, ta.activity)} aspect="aspect-4/3" />
                  </li>
                ) : null;
              })}
            </Grid>
          </div>
        </Section>
      ) : null}
      {trips.length ? (
        <Section ground="sunken">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader heading="Itineraries" lede={`Day by day plans that include ${town.name}.`} align="start" />
              {pageFor(route.plan(town.id)) ? <ArrowLink href={route.plan(town.id)}>{`Plan a trip to ${town.name}`}</ArrowLink> : <ArrowLink href={route.itineraries()}>All itineraries</ArrowLink>}
            </div>
            <Grid cols={3}>
              {trips.map((i) => (
                <li key={i.slug}>
                  <DestinationCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={route.itinerary(i.slug)} cta="View itinerary" aspect="aspect-4/3" />
                </li>
              ))}
            </Grid>
          </div>
        </Section>
      ) : null}
      <Nearby ids={town.nearby} />
      <BookingPath town={town} />
    </>
  );
}

/* An area (Long Beach): a place inside a town with its own page. The rebuild gives it the same sections as a town. */
export function AreaPage({ area }: { area: Destination }) {
  const parent = getDestination(area.parent!)!;
  return (
    <>
      <PageNav label={area.name} trail={trail(area.id)} />
      <SplitHero
        heading={area.name}
        lede={area.standfirst!}
        photo={area.hero!}
        below={
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={staysIn(parent.id)} variant="primary" external>
              {`Find a stay in ${parent.name}`}
            </ButtonLink>
          </div>
        }
      />
      <Nearby ids={area.nearby} />
    </>
  );
}

/* ── Things to do ─────────────────────────────────────────────────────────── */

function ActivityFaqs({ town, activities }: { town: Town; activities: TownActivity[] }) {
  const groups = activities.filter((ta) => ta.faqs.length);
  if (!groups.length) return null;
  return (
    <Section ground="sunken" id="questions">
      <div className="flex flex-col gap-12">
        <SectionHeader heading="Frequently asked questions" lede={`What people ask about ${town.name}, by activity.`} align="start" />
        {groups.map((ta) => (
          <div key={ta.activity} className="grid grid-cols-1 gap-4 border-t border-neutral-150 pt-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
            <h3 className="text-subheading text-neutral-900">{activityName(ta.activity)}</h3>
            <Accordion level={4} items={ta.faqs.map((f) => ({ id: f.id, title: f.question, content: <p className="text-body text-neutral-800">{f.answer}</p> }))} />
          </div>
        ))}
      </div>
    </Section>
  );
}

export function ThingsToDoPage({ town }: { town: Town }) {
  const tabs = [{ id: "all", label: "All activities", href: route.thingsToDo(town.id) }, ...activityTabs(town.id)];
  return (
    <>
      <PageNav label={`Things to do in ${town.name}`} trail={trail(town.id, [{ label: "Things to do" }])} tabs={tabs} current="all" />
      <PageIntro heading={`Things to do in ${town.name}`} lede={`The places people come to ${town.name} for, one activity at a time.`} />
      {town.activities.map((ta, i) => (
        <Section key={ta.activity} id={ta.activity} flush={i === 0 ? "top" : undefined} className={i > 0 ? "border-t border-neutral-150" : undefined}>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader heading={activityName(ta.activity)} lede={ta.intro} align="start" />
              <ArrowLink href={route.activity(town.id, ta.activity)}>{`All ${lower(activityName(ta.activity))} in ${town.name}`}</ArrowLink>
            </div>
            <Grid cols={3}>
              {ta.places.slice(0, TOP).map((p) => (
                <li key={p.id}>
                  <PlaceCard place={p} href={`${route.activity(town.id, ta.activity)}#${p.id}`} />
                </li>
              ))}
            </Grid>
          </div>
        </Section>
      ))}
      <ActivityFaqs town={town} activities={town.activities} />
      <BookingPath town={town} />
    </>
  );
}

export function ActivityPage({ town, ta }: { town: Town; ta: TownActivity }) {
  const activity = activityById.get(ta.activity)!;
  const guides = allArticles().filter((a) => a.location === town.id && a.activity === ta.activity);
  return (
    <>
      <PageNav
        label={`Things to do in ${town.name}`}
        trail={trail(town.id, [{ label: "Things to do", href: route.thingsToDo(town.id) }, { label: activity.name }])}
        tabs={activityTabs(town.id)}
        current={ta.activity}
      />
      <PageIntro heading={`${activity.name} in ${town.name}`} lede={ta.intro} />
      <Section flush="top">
        <div className="flex flex-col">
          {ta.places.map((p, i) => (
            <PlaceRow key={p.id} place={p} priority={i === 0} />
          ))}
        </div>
      </Section>
      {town.seasons ? (
        <Section ground="sunken">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader heading="When to go" lede={town.seasons.crowdsNote} align="start" />
              <ArrowLink href={route.bestTime(town.id)}>{`Best time to visit ${town.name}`}</ArrowLink>
            </div>
            <SeasonCalendar seasons={town.seasons} rows={false} />
          </div>
        </Section>
      ) : null}
      {guides.length ? (
        <Section>
          <div className="flex flex-col gap-8">
            <SectionHeader heading="Guides" align="start" />
            <Grid cols={3}>
              {guides.map((a) => (
                <li key={a.slug}>
                  <DestinationCard photo={a.hero} title={a.title} text={a.dek} href={route.article(a)} cta="Read the guide" aspect="aspect-4/3" />
                </li>
              ))}
            </Grid>
          </div>
        </Section>
      ) : null}
      {ta.faqs.length ? <Faq heading={`${activity.name} in ${town.name}: questions`} items={ta.faqs} ground="paper" /> : null}
      <BookingPath town={town} activity={activity} />
    </>
  );
}

/* ── Plan your trip and Best time ─────────────────────────────────────────── */

export function PlanPage({ town }: { town: Town }) {
  const trips = itinerariesFor(town.id);
  const guides = allArticles().filter((a) => a.location === town.id);
  return (
    <>
      <PageNav label={`Plan a trip to ${town.name}`} trail={trail(town.id, [{ label: "Plan your trip" }])} tabs={planTabs(town.id)} current="plan" />
      <PageIntro heading={`Plan a trip to ${town.name}`} lede="When to come, how long to stay, and the questions people ask before they book." />
      {town.seasons ? (
        <Section flush="top">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader heading="Best time to visit" lede={town.seasons.crowdsNote} align="start" />
              <ArrowLink href={route.bestTime(town.id)}>Month by month</ArrowLink>
            </div>
            <SeasonCalendar seasons={town.seasons} rows={false} />
          </div>
        </Section>
      ) : null}
      <Section id="itineraries" className="border-t border-neutral-150">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="Itineraries" lede={trips.length ? `Day by day plans that include ${town.name}.` : undefined} align="start" />
          {trips.length ? (
            <Grid cols={3}>
              {trips.map((i) => (
                <li key={i.slug}>
                  <DestinationCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={route.itinerary(i.slug)} cta="View itinerary" aspect="aspect-4/3" />
                </li>
              ))}
            </Grid>
          ) : (
            <EmptyState icon={Route} level={3} heading={`No itinerary includes ${town.name} yet`} body="The province-wide trips may still pass close by." action={{ label: "All itineraries", href: route.itineraries() }} />
          )}
        </div>
      </Section>
      <Section id="guides" className="border-t border-neutral-150">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="Guides" align="start" />
          {guides.length ? (
            <Grid cols={3}>
              {guides.map((a) => (
                <li key={a.slug}>
                  <DestinationCard photo={a.hero} title={a.title} text={a.dek} href={route.article(a)} cta="Read the guide" aspect="aspect-4/3" />
                </li>
              ))}
            </Grid>
          ) : (
            <EmptyState
              icon={BookOpen}
              level={3}
              heading={`No guides for ${town.name} yet`}
              body="Things to do covers every activity here, with the places and the questions people ask."
              action={town.activities.length ? { label: "Things to do", href: route.thingsToDo(town.id) } : { label: "All travel guides", href: route.guidesHub() }}
            />
          )}
        </div>
      </Section>
      {town.planning.length ? <Faq heading={`Planning questions about ${town.name}`} items={town.planning} ground="sunken" /> : null}
      <BookingPath town={town} />
    </>
  );
}

export function BestTimePage({ town }: { town: Town }) {
  const s = town.seasons!;
  return (
    <>
      <PageNav label={`Plan a trip to ${town.name}`} trail={trail(town.id, [{ label: "Plan your trip", href: route.plan(town.id) }, { label: "Best time to visit" }])} tabs={planTabs(town.id)} current="best-time" />
      <PageIntro heading={`Best time to visit ${town.name}`} lede={s.intro} />
      <Section flush="top">
        <SeasonCalendar seasons={s} />
      </Section>
      <Section className="border-t border-neutral-150">
        <div className="flex flex-col gap-8">
          <SectionHeader heading={s.heading} align="start" />
          <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
            {s.periods.map((p) => (
              <div key={p.heading} className="flex max-w-measure flex-col gap-2 border-t border-neutral-150 pt-6">
                <h3 className="text-subheading text-neutral-900">{p.heading}</h3>
                <p className="text-body text-neutral-800">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>
      <BookingPath town={town} />
    </>
  );
}

export const townOrUndefined = (id: string) => getTown(id);
