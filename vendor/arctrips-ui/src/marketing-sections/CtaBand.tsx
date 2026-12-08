import Image from "next/image";
import { useId, type ReactNode } from "react";
import { Container, Section } from "../layout-and-surfaces";
import { SectionIntro } from "../typography";
import type { Photo } from "../lib/types";

export type CtaStat = { figure: string; label: string };

export type CtaBandProps = {
  /** The heading. On the card ground it is the one sentence of the card. */
  heading: string;
  lede?: string;
  /** Leave it out for a photograph with one line and nothing to press. One primary action and at most one text link. On navy the primary is `Button variant="onNavy"`, a second action is `variant="onMedia"` (white outline), and a link is `TextLink tone="onNavy"`. */
  actions?: ReactNode;
  /** navy is the flat navy band. sunken is a quiet band. card is an inline card for the end of an article: one sentence and one action. */
  ground?: "navy" | "sunken" | "card";
  /** start left aligns the text in a 576px column, as a Whale band does. center is for a short closing line. */
  align?: "start" | "center";
  /** A photograph of the place behind the band, under a 75% navy scrim. It puts the band on navy, so the on-navy button and link apply. */
  photo?: Photo;
  /** Up to three figures under the text, on navy or a photograph. */
  stats?: readonly CtaStat[];
};

const actionRow = {
  start: "flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6",
  center: "flex flex-col items-center gap-4 md:flex-row md:gap-6",
} as const;

/** The closing band of a marketing page: one heading and one or two actions, on navy, a quiet ground, a photograph, or a card. Server component. */
export default function CtaBand({ heading, lede, actions, ground = "navy", align = "start", photo, stats }: CtaBandProps) {
  const id = useId();

  if (ground === "card" && !photo) {
    return (
      <section aria-labelledby={id} className="flex flex-col gap-4 rounded-card border border-neutral-150 bg-neutral-50 p-6 md:flex-row md:items-center md:justify-between">
        <p id={id} className="max-w-md text-body text-neutral-900">
          {heading}
        </p>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-4">{actions}</div> : null}
      </section>
    );
  }

  const onNavy = ground === "navy" || Boolean(photo);
  const intro = (
    <SectionIntro
      align={align}
      tone={onNavy ? "onNavy" : "default"}
      heading={heading}
      lede={lede}
      id={id}
      actions={actions ? <div className={actionRow[align]}>{actions}</div> : undefined}
    />
  );
  const column = (
    <div className={`flex flex-col gap-12 ${align === "start" ? "max-w-xl" : "items-center"}`}>
      {intro}
      {stats && stats.length > 0 ? (
        <dl className="grid grid-cols-1 gap-6 border-t border-paper/20 pt-8 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1">
              <dt className="text-body text-paper/80">{s.label}</dt>
              <dd className="text-title-lg font-semibold tabular-nums text-paper">{s.figure}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );

  if (photo) {
    return (
      <section aria-labelledby={id} data-ground="navy" className="relative isolate overflow-hidden bg-navy py-16 md:py-24">
        <Image src={photo.src} alt="" fill sizes="100vw" className="-z-10 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-navy/75" />
        <Container>{column}</Container>
      </section>
    );
  }

  if (ground === "navy") {
    return (
      <section aria-labelledby={id} data-ground="navy" className="bg-navy py-12 md:py-16">
        <Container>{column}</Container>
      </section>
    );
  }

  return (
    <Section ground="sunken" spacing="compact" labelledBy={id}>
      {column}
    </Section>
  );
}
