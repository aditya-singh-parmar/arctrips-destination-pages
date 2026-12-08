/* Experience pages and their index, in the format of Hermelie's sample (whale watching in BC, 2026-12-04, D-32):
   title, one line, photo, the five tabs, at a glance, best places, best time, then the detail as accordions,
   and the stay band. Content comes from the team's docs (_data/experiences/). */
import Image from "next/image";
import { CalendarDays, Clock, MapPin, NotebookPen, Users, type LucideIcon } from "lucide-react";
import { ArticleBody, type ArticleBlock } from "../../../../../ds/components/Article";
import { ArrowLink } from "../../../../../ds/components/Button";
import { DestinationCard, Tile } from "../../../../../ds/components/Cards";
import { Accordion, EmptyState, FactGrid, StayBand } from "../../../../../ds/components/Content";
import { PageIntro } from "../../../../../ds/components/Hero";
import type { Crumb } from "../../../../../ds/components/Navigation";
import { Section, SectionHeader, Wrap } from "../../../../../ds/components/Section";
import { SectionTabs } from "../../../../../ds/components/SectionTabs";
import { allArticles, getTown } from "../../_lib/content";
import { SCOPE_NAME, tiles, type Experience } from "../../_lib/experiences";
import { trail } from "../../_lib/nav";
import { SISTER_BRAND_URL, href, route, staysIn } from "../../_lib/urls";
import PageNav from "../PageNav";

type Scope = Experience["scope"];

const TABS = [
  { id: "main", label: "Overview" },
  { id: "where", label: "Where to Go" },
  { id: "when", label: "Best Time" },
  { id: "expect", label: "What to Expect" },
  { id: "tips", label: "Travel Tips" },
];

const ICONS: LucideIcon[] = [CalendarDays, MapPin, Clock, Users];
const IN: Record<Scope, string> = { bc: "in BC", "vancouver-island": "on Vancouver Island" };

const crumbs = (scope: Scope, last?: string) => {
  const tail: Crumb[] = [{ label: "Experiences", href: href(route.experiences(scope)) }, ...(last ? [{ label: last }] : [])];
  return trail(scope === "vancouver-island" ? "vancouver-island" : "bc", tail);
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
          <ArrowLink href={SISTER_BRAND_URL} tone="paper">
            Book a fishing charter
          </ArrowLink>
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
      <PageIntro heading={`Experiences ${scope === "bc" ? "in British Columbia" : "on Vancouver Island"}`} lede={lede} />
      <Section flush="top">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {tiles(scope).map((t) => (
            <li key={t.id}>
              <Tile photo={t.photo} title={t.name} meta={season(t)} text={t.experience?.dek} href={href(route.experience(scope, t.id))} />
            </li>
          ))}
        </ul>
      </Section>
      <Stay scope={scope} />
    </>
  );
}

/* What the experience file says first about when to go, as the province page's tiles show it. */
const season = (t: ReturnType<typeof tiles>[number]) => {
  const g = t.experience?.glance[0];
  return g ? `${g.term}: ${g.value}` : undefined;
};

const blocks = (b: Experience["sections"][number]["blocks"]): ArticleBlock[] => b.map((x) => (x.type === "heading" ? { ...x, level: 3 as const } : x));

function Detail({ sections }: { sections: Experience["sections"] }) {
  if (!sections.length) return null;
  return <Accordion level={3} items={sections.map((s, i) => ({ id: `${s.tab}-${i}`, title: s.heading, content: <ArticleBody blocks={blocks(s.blocks)} /> }))} />;
}

export function ExperiencePage({ scope, id, name, e }: { scope: Scope; id: string; name: string; e?: Experience }) {
  const tile = tiles(scope).find((t) => t.id === id)!;
  const title = e?.title ?? `${name} ${scope === "bc" ? "in British Columbia" : "on Vancouver Island"}`;
  if (!e) {
    const other = tiles("bc").find((t) => t.id === id && t.experience);
    return (
      <>
        <PageNav label={name} trail={crumbs(scope, name)} />
        <PageIntro heading={title} />
        <Section flush="top">
          <EmptyState
            icon={NotebookPen}
            heading="This guide is being written"
            body={`Our guide to ${name.toLowerCase()} ${IN[scope]} is on its way.${other ? ` Our guide for all of British Columbia covers it in the meantime.` : ""}`}
            action={{ label: other ? `${name} in British Columbia` : "All experiences", href: other ? href(route.experience("bc", id)) : href(route.experiences(scope)) }}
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
      <PageIntro heading={e.title} lede={e.dek} />
      <Wrap className="pb-8">
        <div className="relative aspect-video overflow-hidden rounded-card bg-neutral-100">
          <Image src={tile.photo.src} alt={tile.photo.alt} fill priority sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover" />
        </div>
      </Wrap>
      <SectionTabs label={name} tabs={TABS} />
      <Section id="overview">
        <div className="flex flex-col gap-12">
          {e.glance.length ? (
            <div className="flex flex-col gap-6">
              <SectionHeader heading={`${name} at a Glance`} align="start" />
              <FactGrid cols={2} items={e.glance.map((g, i) => ({ icon: ICONS[i % ICONS.length], term: g.term, value: g.value }))} />
            </div>
          ) : null}
          {of("overview").length ? (
            <div className="max-w-measure">
              <ArticleBody blocks={of("overview").flatMap((s, i) => [...(i || of("overview").length > 1 ? [{ type: "heading" as const, level: 3 as const, text: s.heading }] : []), ...blocks(s.blocks)])} />
            </div>
          ) : null}
        </div>
      </Section>
      <Section id="where" className="border-t border-neutral-150">
        <div className="flex flex-col gap-10">
          <SectionHeader heading={`Best Places for ${name} ${IN[scope]}`} align="start" />
          {places.length ? (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {places.map((p) => {
                const t = getTown(p.town!)!;
                return (
                  <li key={p.name}>
                    <DestinationCard photo={t.hero!} title={p.name} text={p.text} href={href(route.destination(t))} cta={`Explore ${t.name}`} />
                  </li>
                );
              })}
            </ul>
          ) : null}
          {others.length ? (
            <div className="flex flex-col gap-4">
              <h3 className="text-subheading text-neutral-900">{places.length ? "More places to go" : "Where to go"}</h3>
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
        <Section ground="sunken">
          <div className="flex flex-col gap-10">
            <SectionHeader heading="What Wildlife Can You See in BC?" align="start" />
            {e.animals.map((g) => (
              <div key={g.group} className="flex flex-col gap-4">
                <h3 className="text-subheading text-neutral-900">{g.group}</h3>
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
      <Section id="when" ground="sunken">
        <div className="flex flex-col gap-8">
          <SectionHeader heading={`Best Time for ${name}`} lede={e.seasons.length ? `See how ${name.toLowerCase()} changes throughout the year.` : undefined} align="start" />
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
      <Section id="expect">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="What to Expect" align="start" />
          <Detail sections={of("expect")} />
        </div>
      </Section>
      <Section id="tips" className="border-t border-neutral-150">
        <div className="flex flex-col gap-8">
          <SectionHeader heading="Travel Tips" align="start" />
          {tips.length ? <Accordion level={3} items={tips} /> : null}
        </div>
      </Section>
      <Stay scope={scope} fishing={id === "fishing"} />
    </>
  );
}
