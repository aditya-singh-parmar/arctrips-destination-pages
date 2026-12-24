/* The design system on one page: the values and parts every page of the site is made of. Spec: DESIGN.md. Not indexed. */
import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { ArticleBody } from "../../ds/components/Article";
import { ArrowLink, Badge, ButtonLink } from "../../ds/components/Button";
import { DestinationCard } from "../../ds/components/Cards";
import { Accordion, EmptyState } from "../../ds/components/Content";
import { EmailCapture } from "../../ds/components/EmailCapture";
import { Grid, Section, SectionHeader } from "../../ds/components/Section";
import { IslandFrame } from "../../ds/explore/IslandFrame";
import { IconList, PhotoTiles, SeasonCards } from "../(site)/_components/Parts";
import { StayStrip } from "../(site)/_components/Booking";
import { getTown } from "../(site)/_lib/content";
import { ISLAND_BOX, islandFrame } from "../(site)/_lib/island";

export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

const SWATCH = ["azure-100", "azure-200", "azure-300", "azure-400", "azure-600", "azure-700", "azure-800", "azure-deep", "navy", "neutral-50", "neutral-150", "neutral-300", "neutral-600", "neutral-800", "neutral-900"];
const TYPE: [string, string, string][] = [["text-display", "Display", "Every page title"], ["text-heading", "Heading", "Every section"], ["text-subheading", "Subheading", "A card, a place"], ["text-body", "Body", "Everything read or pressed"], ["text-small", "Small", "Badges, breadcrumbs, map credit"]];

export default function DesignSystem() {
  const t = getTown("tofino")!, u = getTown("ucluelet")!, v = getTown("victoria")!;
  return (
    <main id="main">
      <Section>
        <h1 className="text-display">Design system</h1>
        <p className="mt-4 max-w-lede text-neutral-600">The living map design. Five sizes of Inter, azure and navy, 6px controls, 12px photographs.</p>
      </Section>
      <Section ground="sunken">
        <SectionHeader heading="Color" align="start" />
        <ul className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {SWATCH.map((c) => (
            <li key={c}>
              <span className="block h-16 rounded-control ring-1 ring-neutral-150 ring-inset" style={{ background: `var(--color-${c})` }} />
              <span className="text-small text-neutral-600">{c}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section>
        <SectionHeader heading="Type" align="start" />
        <ul className="mt-6">
          {TYPE.map(([c, n, use]) => (
            <li key={c} className="border-t border-neutral-150 py-5">
              <p className={`${c} text-neutral-900`}>{n}</p>
              <p className="text-neutral-600">{use}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section ground="sunken">
        <SectionHeader heading="Actions" align="start" />
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <ButtonLink href="#a" variant="primary">Find a stay</ButtonLink>
          <ButtonLink href="#a">Things to do</ButtonLink>
          <ArrowLink href="#a">Explore surfing</ArrowLink>
          <Badge tone="azure">Best Mar to Oct</Badge>
        </div>
        <div className="mt-8"><StayStrip town={t} /></div>
        <EmailCapture label="Email address" hint="One email when tours open. Nothing else." />
      </Section>
      <Section>
        <SectionHeader heading="Photographs" align="start" />
        <div className="mt-8 flex flex-col gap-12">
          <PhotoTiles tall items={[t, u, v].map((x) => ({ title: x.name, meta: "Best Mar to Oct", photo: x.hero!, href: "#p" }))} />
          <Grid cols={3}>{[t, u, v].map((x) => <li key={x.id}><DestinationCard photo={x.hero!} title={x.name} text={x.standfirst} href="#p" /></li>)}</Grid>
          <SeasonCards cards={t.seasonCards} />
        </div>
      </Section>
      <Section ground="sunken">
        <SectionHeader heading="The island map" align="start" />
        <div className="mt-8"><IslandFrame {...islandFrame()} island={ISLAND_BOX} /></div>
      </Section>
      <Section>
        <SectionHeader heading="Reading" align="start" />
        <div className="mt-8"><ArticleBody blocks={t.activities[2].places[0].blocks} /></div>
        <div className="mx-auto mt-12 max-w-[720px]"><IconList items={t.glance} /></div>
        <div className="mx-auto mt-12 max-w-[720px]"><Accordion items={t.faqs.slice(0, 3).map((f) => ({ id: f.id, title: f.question, content: <p>{f.answer}</p> }))} /></div>
        <div className="mt-12"><EmptyState icon={CalendarDays} heading="Nothing here yet" body="Says what is coming and offers the nearest way on." action={{ label: "All destinations", href: "#e" }} /></div>
      </Section>
    </main>
  );
}
