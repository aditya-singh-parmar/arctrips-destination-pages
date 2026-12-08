/* Town, area, Things to do, activity, Plan your trip and Best time: one layout each, every town through the same code. */
import { ArrowLink, Button } from "@arctrips/ui/buttons-and-links";
import { Accordion, DefinitionList } from "@arctrips/ui/data-display";
import { EmptyState } from "@arctrips/ui/feedback-and-status";
import { Section } from "@arctrips/ui/layout-and-surfaces";
import { DestinationCard, FaqSection, HeroBlock } from "@arctrips/ui/marketing-sections";
import { SectionIntro } from "@arctrips/ui/typography";
import { activityById } from "../../_lib/catalog";
import { allArticles, getDestination, getTown, itinerariesFor } from "../../_lib/content";
import type { Destination, Town, TownActivity } from "../../_lib/model";
import { activityTabs, planTabs, trail, townTabs } from "../../_lib/nav";
import { pageFor } from "../../_lib/pages";
import { href, route, staysIn } from "../../_lib/urls";
import BookingPath from "../BookingPath";
import { PhotoCard } from "../Cards";
import PageNav from "../PageNav";
import { PlaceCard, PlaceRow } from "../Places";
import SeasonCalendar from "../SeasonCalendar";

const TOP = 6; // D-20: top 6 places per activity on the town's Things to do page

const activityName = (id: string) => activityById.get(id)?.name ?? id;
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function Nearby({ ids }: { ids: string[] }) {
  const towns = ids.map((id) => getDestination(id)).filter((d): d is Destination => Boolean(d?.hero));
  if (!towns.length) return null;
  return (
    <Section divider>
      <div className="flex flex-col gap-8">
        <SectionIntro heading="Nearby" />
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {towns.map((t) => (
            <li key={t.id}>
              <DestinationCard destination={{ name: t.name, region: "", photo: t.hero!, listingsCount: 0, href: href(route.destination(t)), blurb: t.summary ?? t.standfirst }} countLabel={null} aspect="4/3" />
            </li>
          ))}
        </ul>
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
      <HeroBlock
        layout="split"
        title={town.name}
        lede={town.standfirst!}
        photo={town.hero!}
        actions={
          <div className="flex flex-wrap gap-3">
            <Button href={staysIn(town.id)} variant="primary" size="lg">
              {`Find a stay in ${town.name}`}
            </Button>
            {town.activities.length ? (
              <Button href={href(route.thingsToDo(town.id))} variant="outline" size="lg">
                Things to do
              </Button>
            ) : null}
          </div>
        }
      />
      {town.why ? (
        <Section divider>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
            <div className="flex max-w-measure flex-col gap-6">
              <SectionIntro heading={town.why.heading} />
              {town.why.paras.map((p, i) => (
                <p key={i} className="text-body text-neutral-800">
                  {p}
                </p>
              ))}
            </div>
            <DefinitionList items={town.why.facts.map((f) => ({ term: f.term, description: f.value }))} dividers valueWeight="regular" />
          </div>
        </Section>
      ) : null}
      {town.seasons ? (
        <Section ground="sunken">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionIntro heading="When to go" lede={town.seasons.intro} />
              <ArrowLink href={href(route.bestTime(town.id))}>{`Best time to visit ${town.name}`}</ArrowLink>
            </div>
            <SeasonCalendar seasons={town.seasons} />
          </div>
        </Section>
      ) : null}
      {town.activities.length ? (
        <Section>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionIntro heading={`Things to do in ${town.name}`} />
              <ArrowLink href={href(route.thingsToDo(town.id))}>All things to do</ArrowLink>
            </div>
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {town.activities.map((ta) => {
                const lead = ta.places.find((p) => p.photo) ?? ta.places[0];
                return lead?.photo ? (
                  <li key={ta.activity}>
                    <PhotoCard photo={lead.photo} title={activityName(ta.activity)} text={ta.intro} href={href(route.activity(town.id, ta.activity))} />
                  </li>
                ) : null;
              })}
            </ul>
          </div>
        </Section>
      ) : null}
      {trips.length ? (
        <Section ground="sunken">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionIntro heading="Itineraries" lede={`Day by day plans that include ${town.name}.`} />
              {pageFor(route.plan(town.id)) ? <ArrowLink href={href(route.plan(town.id))}>{`Plan a trip to ${town.name}`}</ArrowLink> : <ArrowLink href={href(route.itineraries())}>All itineraries</ArrowLink>}
            </div>
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {trips.map((i) => (
                <li key={i.slug}>
                  <PhotoCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={href(route.itinerary(i.slug))} />
                </li>
              ))}
            </ul>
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
      <HeroBlock
        layout="split"
        title={area.name}
        lede={area.standfirst!}
        photo={area.hero!}
        actions={
          <Button href={staysIn(parent.id)} variant="primary" size="lg">
            {`Find a stay in ${parent.name}`}
          </Button>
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
    <Section ground="sunken" id="questions" className="scroll-mt-48">
      <div className="flex flex-col gap-12">
        <SectionIntro heading="Frequently asked questions" lede={`What people ask about ${town.name}, by activity.`} />
        {groups.map((ta) => (
          <div key={ta.activity} className="grid grid-cols-1 gap-4 border-t border-neutral-150 pt-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
            <h3 className="text-panel text-neutral-900">{activityName(ta.activity)}</h3>
            <Accordion headingLevel={4} items={ta.faqs.map((f) => ({ id: f.id, title: f.question, content: <p className="text-body text-neutral-800">{f.answer}</p> }))} />
          </div>
        ))}
      </div>
    </Section>
  );
}

export function ThingsToDoPage({ town }: { town: Town }) {
  const tabs = [{ id: "all", label: "All activities", href: href(route.thingsToDo(town.id)) }, ...activityTabs(town.id)];
  return (
    <>
      <PageNav label={`Things to do in ${town.name}`} trail={trail(town.id, [{ label: "Things to do" }])} tabs={tabs} current="all" />
      <Section spacing="compact">
        <SectionIntro level={1} heading={`Things to do in ${town.name}`} lede={`The places people come to ${town.name} for, one activity at a time.`} />
      </Section>
      {town.activities.map((ta, i) => (
        <Section key={ta.activity} id={ta.activity} spacing={i === 0 ? "compact" : "section"} divider={i > 0} className={i === 0 ? "scroll-mt-48 pt-0" : "scroll-mt-48"}>
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionIntro heading={activityName(ta.activity)} lede={ta.intro} />
              <ArrowLink href={href(route.activity(town.id, ta.activity))}>{`All ${lower(activityName(ta.activity))} in ${town.name}`}</ArrowLink>
            </div>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {ta.places.slice(0, TOP).map((p) => (
                <li key={p.id}>
                  <PlaceCard place={p} href={`${href(route.activity(town.id, ta.activity))}#${p.id}`} />
                </li>
              ))}
            </ul>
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
        trail={trail(town.id, [{ label: "Things to do", href: href(route.thingsToDo(town.id)) }, { label: activity.name }])}
        tabs={activityTabs(town.id)}
        current={ta.activity}
      />
      <Section spacing="compact">
        <SectionIntro level={1} heading={`${activity.name} in ${town.name}`} lede={ta.intro} />
      </Section>
      <Section spacing="compact" className="pt-0">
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
              <SectionIntro heading="When to go" lede={town.seasons.crowdsNote} />
              <ArrowLink href={href(route.bestTime(town.id))}>{`Best time to visit ${town.name}`}</ArrowLink>
            </div>
            <SeasonCalendar seasons={town.seasons} rows={false} />
          </div>
        </Section>
      ) : null}
      {guides.length ? (
        <Section>
          <div className="flex flex-col gap-8">
            <SectionIntro heading="Guides" />
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {guides.map((a) => (
                <li key={a.slug}>
                  <PhotoCard photo={a.hero} title={a.title} text={a.dek} href={href(route.article(a))} />
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ) : null}
      {ta.faqs.length ? (
        <Section>
          <FaqSection heading={`${activity.name} in ${town.name}: questions`} items={ta.faqs} />
        </Section>
      ) : null}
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
      <Section spacing="compact">
        <SectionIntro level={1} heading={`Plan a trip to ${town.name}`} lede="When to come, how long to stay, and the questions people ask before they book." />
      </Section>
      {town.seasons ? (
        <Section spacing="compact" className="pt-0">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionIntro heading="Best time to visit" lede={town.seasons.crowdsNote} />
              <ArrowLink href={href(route.bestTime(town.id))}>Month by month</ArrowLink>
            </div>
            <SeasonCalendar seasons={town.seasons} rows={false} />
          </div>
        </Section>
      ) : null}
      <Section id="itineraries" divider className="scroll-mt-48">
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Itineraries" lede={trips.length ? `Day by day plans that include ${town.name}.` : undefined} />
          {trips.length ? (
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {trips.map((i) => (
                <li key={i.slug}>
                  <PhotoCard photo={i.hero} title={i.title} meta={`${i.days} ${i.days === 1 ? "day" : "days"}`} href={href(route.itinerary(i.slug))} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={`No itinerary includes ${town.name} yet`} body="The province-wide trips may still pass close by." action={<Button href={href(route.itineraries())} variant="secondary">All itineraries</Button>} />
          )}
        </div>
      </Section>
      <Section id="guides" divider className="scroll-mt-48">
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Guides" />
          {guides.length ? (
            <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {guides.map((a) => (
                <li key={a.slug}>
                  <PhotoCard photo={a.hero} title={a.title} text={a.dek} href={href(route.article(a))} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={`No guides for ${town.name} yet`} body="Things to do covers every activity here, with the places and the questions people ask." action={<Button href={town.activities.length ? href(route.thingsToDo(town.id)) : href(route.guidesHub())} variant="secondary">{town.activities.length ? "Things to do" : "All travel guides"}</Button>} />
          )}
        </div>
      </Section>
      {town.planning.length ? (
        <Section ground="sunken">
          <FaqSection heading={`Planning questions about ${town.name}`} items={town.planning} />
        </Section>
      ) : null}
      <BookingPath town={town} />
    </>
  );
}

export function BestTimePage({ town }: { town: Town }) {
  const s = town.seasons!;
  return (
    <>
      <PageNav label={`Plan a trip to ${town.name}`} trail={trail(town.id, [{ label: "Plan your trip", href: href(route.plan(town.id)) }, { label: "Best time to visit" }])} tabs={planTabs(town.id)} current="best-time" />
      <Section spacing="compact">
        <SectionIntro level={1} heading={`Best time to visit ${town.name}`} lede={s.intro} />
      </Section>
      <Section spacing="compact" className="pt-0">
        <SeasonCalendar seasons={s} />
      </Section>
      <Section divider>
        <div className="flex flex-col gap-8">
          <SectionIntro heading={s.heading} />
          <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2">
            {s.periods.map((p) => (
              <div key={p.heading} className="flex max-w-measure flex-col gap-2 border-t border-neutral-150 pt-6">
                <h3 className="text-panel text-neutral-900">{p.heading}</h3>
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
