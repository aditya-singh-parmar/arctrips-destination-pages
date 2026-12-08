/* Experience pages and their index, in the format of Hermelie's sample (whale watching in BC, 2026-12-04, D-32):
   title, one line, photo, the five tabs, at a glance, best places, best time, then the detail as accordions,
   and the stay band. Content comes from the team's docs (_data/experiences/). */
import Image from "next/image";
import { CalendarDays, Clock, MapPin, Users, type LucideIcon } from "lucide-react";
import { Button } from "@arctrips/ui/buttons-and-links";
import { Accordion } from "@arctrips/ui/data-display";
import { ArticleBody } from "@arctrips/ui/editorial";
import { EmptyState } from "@arctrips/ui/feedback-and-status";
import { Container, Section } from "@arctrips/ui/layout-and-surfaces";
import { SectionIntro } from "@arctrips/ui/typography";
import type { PostBlock } from "@arctrips/ui/lib/editorial";
import { allArticles, getTown } from "../../_lib/content";
import { SCOPE_NAME, tiles, type Experience } from "../../_lib/experiences";
import { SISTER_BRAND_URL, href, route, staysIn } from "../../_lib/urls";
import PageNav from "../PageNav";
import SectionTabs from "../SectionTabs";
import { ExploreCard, StayBand, Tile, stuckRow } from "../v2/Blocks";
import { Glance, v2Trail } from "./V2";

type Scope = Experience["scope"];

const TABS = [
  { id: "where", label: "Where to Go" },
  { id: "when", label: "Best Time" },
  { id: "expect", label: "What to Expect" },
  { id: "tips", label: "Travel Tips" },
];

const ICONS: LucideIcon[] = [CalendarDays, MapPin, Clock, Users];
const IN: Record<Scope, string> = { bc: "in BC", "vancouver-island": "on Vancouver Island" };

const crumbs = (scope: Scope, last?: string) => {
  const tail = [{ label: "Experiences", href: href(route.experiences(scope)) }, ...(last ? [{ label: last }] : [])];
  return v2Trail(tail, scope === "vancouver-island");
};

function Stay({ scope, fishing }: { scope: Scope; fishing?: boolean }) {
  return (
    <StayBand
      heading="Looking for Somewhere to Stay?"
      lede={`Discover accommodation close to your next ${SCOPE_NAME[scope]} adventure.`}
      photo={getTown("ucluelet")!.hero!}
      href={staysIn(scope)}
      extra={
        fishing ? (
          <Button href={SISTER_BRAND_URL} variant="onMedia" size="lg">
            Book a fishing charter
          </Button>
        ) : undefined
      }
    />
  );
}

export function ExperiencesPage({ scope }: { scope: Scope }) {
  const lede = scope === "bc" ? "Discover exciting activities and experiences across British Columbia." : "From ocean adventures to mountain trails, discover activities for every kind of traveler.";
  return (
    <>
      <PageNav label="Experiences" trail={crumbs(scope)} />
      <Section spacing="compact">
        <SectionIntro level={1} heading={`Experiences ${scope === "bc" ? "in British Columbia" : "on Vancouver Island"}`} lede={lede} />
      </Section>
      <Section spacing="compact" className="pt-0">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {tiles(scope).map((t) => (
            <li key={t.id}>
              <Tile photo={t.photo} title={t.name} text={t.experience?.dek} href={href(route.experience(scope, t.id))} />
            </li>
          ))}
        </ul>
      </Section>
      <Stay scope={scope} />
    </>
  );
}

const blocks = (b: Experience["sections"][number]["blocks"]): PostBlock[] => b.map((x) => (x.type === "heading" ? { ...x, level: 3 as const } : x));

function Detail({ sections }: { sections: Experience["sections"] }) {
  if (!sections.length) return null;
  return <Accordion headingLevel={3} items={sections.map((s, i) => ({ id: `${s.tab}-${i}`, title: s.heading, content: <ArticleBody blocks={blocks(s.blocks)} /> }))} />;
}

export function ExperiencePage({ scope, id, name, e }: { scope: Scope; id: string; name: string; e?: Experience }) {
  const tile = tiles(scope).find((t) => t.id === id)!;
  const title = e?.title ?? `${name} ${scope === "bc" ? "in British Columbia" : "on Vancouver Island"}`;
  if (!e) {
    const other = tiles("bc").find((t) => t.id === id && t.experience);
    return (
      <>
        <PageNav label={name} trail={crumbs(scope, name)} />
        <Container width="wrap" className="flex flex-col gap-6 pt-12 pb-8 md:pt-16">
          <h1 className="text-section text-neutral-900">{title}</h1>
        </Container>
        <Section spacing="compact" className="pt-0">
          <EmptyState
            title="This guide is being written"
            body={`Our guide to ${name.toLowerCase()} ${IN[scope]} is on its way.${other ? ` Our guide for all of British Columbia covers it in the meantime.` : ""}`}
            action={
              <Button href={other ? href(route.experience("bc", id)) : href(route.experiences(scope))} variant="secondary">
                {other ? `${name} in British Columbia` : "All experiences"}
              </Button>
            }
          />
        </Section>
        <Stay scope={scope} />
      </>
    );
  }
  const of = (tab: string) => e.sections.filter((s) => s.tab === tab);
  const places = e.places.filter((p) => p.town && getTown(p.town));
  const others = e.places.filter((p) => !(p.town && getTown(p.town)));
  const related = allArticles().filter((a) => a.section === "travel-guides" && a.location === scope && a.slug.includes(id.replace(/ing$/, "")));
  const tips = [
    ...of("tips").map((s, i) => ({ id: `tips-${i}`, title: s.heading, content: <ArticleBody blocks={blocks(s.blocks)} /> })),
    ...(related.length
      ? [
          {
            id: "related",
            title: "Related Travel Guides",
            content: (
              <ul className="flex flex-col gap-2">
                {related.map((a) => (
                  <li key={a.slug}>
                    <a href={href(route.article(a))} className="text-body font-semibold text-azure-600 underline underline-offset-4 hover:text-azure-700">
                      {a.title}
                    </a>
                  </li>
                ))}
              </ul>
            ),
          },
        ]
      : []),
    ...(e.faqs.length
      ? [
          {
            id: "faqs",
            title: "Frequently Asked Questions",
            content: (
              <dl className="flex flex-col gap-4">
                {e.faqs.map((f) => (
                  <div key={f.question} className="flex flex-col gap-1">
                    <dt className="text-body font-semibold text-neutral-900">{f.question}</dt>
                    <dd className="text-body text-neutral-700">{f.answer}</dd>
                  </div>
                ))}
              </dl>
            ),
          },
        ]
      : []),
  ];
  return (
    <>
      <PageNav label={name} trail={crumbs(scope, name)} />
      <Container width="wrap" className="flex flex-col gap-4 pt-8 pb-8 md:pt-12">
        <h1 className="text-section text-neutral-900">{e.title}</h1>
        <p className="max-w-lede text-body text-neutral-600">{e.dek}</p>
      </Container>
      <Container width="wrap" className="pb-8">
        <div className="relative aspect-video overflow-hidden rounded-card bg-neutral-100 shadow-media">
          <Image src={tile.photo.src} alt={tile.photo.alt} fill priority sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover" />
        </div>
      </Container>
      <div className={stuckRow}>
        <div className="mx-auto max-w-wrap px-4 md:px-8">
          <SectionTabs label={name} sections={TABS} />
        </div>
      </div>
      <Section id="overview" className="scroll-mt-48" spacing="compact">
        <div className="flex flex-col gap-12">
          {e.glance.length ? <Glance heading={`${name} at a Glance`} items={e.glance.map((g, i) => ({ icon: ICONS[i % ICONS.length], term: g.term, value: g.value }))} /> : null}
          {of("overview").length ? (
            <div className="max-w-measure">
              <ArticleBody blocks={of("overview").flatMap((s, i) => [...(i || of("overview").length > 1 ? [{ type: "heading" as const, level: 3 as const, text: s.heading }] : []), ...blocks(s.blocks)])} />
            </div>
          ) : null}
        </div>
      </Section>
      <Section id="where" className="scroll-mt-48" spacing="compact" divider>
        <div className="flex flex-col gap-10">
          <SectionIntro heading={`Best Places for ${name} ${IN[scope]}`} />
          {places.length ? (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {places.map((p) => {
                const t = getTown(p.town!)!;
                return (
                  <li key={p.name}>
                    <ExploreCard photo={t.hero!} title={p.name} text={p.text} href={href(route.destination(t))} cta={`Explore ${t.name}`} />
                  </li>
                );
              })}
            </ul>
          ) : null}
          {others.length ? (
            <div className="flex flex-col gap-4">
              <h3 className="text-panel text-neutral-900">{places.length ? "More places to go" : "Where to go"}</h3>
              <dl className="grid grid-cols-1 gap-x-12 gap-y-4 md:grid-cols-2">
                {others.map((p) => (
                  <div key={p.name} className="flex flex-col gap-1 border-t border-neutral-150 pt-4">
                    <dt className="text-body font-semibold text-neutral-900">{p.name}</dt>
                    <dd className="text-body text-neutral-600">{p.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
          <Detail sections={of("where")} />
        </div>
      </Section>
      {e.animals?.length ? (
        <Section ground="sunken" spacing="compact">
          <div className="flex flex-col gap-10">
            <SectionIntro heading="What Wildlife Can You See in BC?" />
            {e.animals.map((g) => (
              <div key={g.group} className="flex flex-col gap-4">
                <h3 className="text-panel text-neutral-900">{g.group}</h3>
                <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((a) => (
                    <div key={a.name} className="flex flex-col gap-1 rounded-card border border-neutral-150 bg-paper p-4">
                      <dt className="text-body font-semibold text-neutral-900">{a.name}</dt>
                      {a.text ? <dd className="text-body text-neutral-600">{a.text}</dd> : null}
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
      <Section id="when" ground="sunken" className="scroll-mt-48" spacing="compact">
        <div className="flex flex-col gap-8">
          <SectionIntro heading={`Best Time for ${name}`} lede={e.seasons.length ? `See how ${name.toLowerCase()} changes throughout the year.` : undefined} />
          {e.seasons.length ? (
            <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {e.seasons.map((s) => (
                <li key={s.name} className="flex flex-col gap-1 rounded-card border border-neutral-150 bg-paper p-4">
                  <span className="text-body font-semibold text-neutral-900">{s.name}</span>
                  <span className="text-body text-neutral-600">{s.text}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <Detail sections={of("when")} />
        </div>
      </Section>
      <Section id="expect" className="scroll-mt-48" spacing="compact">
        <div className="flex flex-col gap-8">
          <SectionIntro heading="What to Expect" />
          <Detail sections={of("expect")} />
        </div>
      </Section>
      <Section id="tips" className="scroll-mt-48" spacing="compact" divider>
        <div className="flex flex-col gap-8">
          <SectionIntro heading="Travel Tips" />
          {tips.length ? <Accordion headingLevel={3} items={tips} /> : null}
        </div>
      </Section>
      <Stay scope={scope} fishing={id === "fishing"} />
    </>
  );
}
