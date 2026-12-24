import Image from "next/image";
import Link from "next/link";
import { Plus, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ButtonLink } from "./Button";
import { JsonLd } from "./JsonLd";
import { Section, SectionHeader, Wrap } from "./Section";
import { cx, type Level, type Photo } from "../cx";
import { Heading } from "../Heading";

/**
 * Hermelie's stay band: the photograph, the heading, one sentence, one action, on deep azure. The way forward on
 * every page (repo rule 5): Search Accommodation by default, or the sister brand's charters. An action that
 * leaves the site says so.
 */
export function StayBand({ heading, lede, photo, href, cta = "Search Accommodation", external = true, extra, level = 2 }: { heading: string; lede: string; photo?: Photo; href: string; cta?: string; external?: boolean; extra?: ReactNode; level?: Level }) {
  return (
    <section className="on-dark bg-azure-deep py-section text-paper">
      <Wrap>
        <div className={cx("grid grid-cols-1 items-center gap-8 md:gap-14", photo && "md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]")}>
          {photo ? (
            <div className="relative aspect-3/2 overflow-hidden rounded-card bg-navy">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 520px, 100vw" className="object-cover" />
            </div>
          ) : null}
          <div className="flex flex-col items-start gap-4">
            <Heading level={level} className="text-heading text-paper">{heading}</Heading>
            <p className="max-w-lede text-body text-azure-200">{lede}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-3">
              <ButtonLink href={href} variant="inverse" external={external}>
                {cta}
              </ButtonLink>
              {extra}
            </div>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/**
 * Disclosures in a list: each title opens its content in place, every answer in the DOM for search engines.
 * The FAQ uses it; so do long guide sections a reader picks from.
 */
export function Accordion({ items, level = 3 }: { items: { id: string; title: string; content: ReactNode }[]; level?: Level }) {
  return (
    <div className="border-t border-neutral-200">
      {items.map((f) => (
        <details key={f.id} id={f.id} className="group/faq border-b border-neutral-200">
          <summary className="flex min-h-tap cursor-pointer list-none items-start justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
            <Heading level={level} className="text-body font-semibold text-neutral-900 group-hover/faq:text-azure-700">{f.title}</Heading>
            <Plus aria-hidden size={20} strokeWidth={1.75} className="mt-1 shrink-0 text-azure-600 transition-transform duration-300 ease-out-expo group-open/faq:rotate-45" />
          </summary>
          <div className="max-w-measure pb-6">{f.content}</div>
        </details>
      ))}
    </div>
  );
}

/**
 * Questions and answers. Native disclosure, so every answer is in the page for readers and search engines alike;
 * `schema` adds the FAQPage structured data. Heading at the left from 1024px.
 */
export function Faq({ id = "faqs", heading = "Frequently Asked Questions", items, schema, ground = "sunken", level = 2 }: { id?: string; heading?: string; items: { question: string; answer: string }[]; schema?: boolean; ground?: "paper" | "sunken"; level?: Level }) {
  return (
    <Section id={id} ground={ground}>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <SectionHeader heading={heading} level={level} align="start" />
        <Accordion level={Math.min(4, level + 1) as Level} items={items.map((f, i) => ({ id: `${id}-${i}`, title: f.question, content: <p className="text-body text-neutral-700">{f.answer}</p> }))} />
      </div>
      {schema ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
          }}
        />
      ) : null}
    </Section>
  );
}

/** A page or block with nothing to show yet: says what is coming and offers the nearest way on. */
export function EmptyState({ icon: Icon, heading, body, action, children, level = 2 }: { icon: LucideIcon; heading: string; body: string; action?: { label: string; href: string }; children?: ReactNode; level?: Level }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-neutral-300 px-4 py-14 sm:px-6 text-center">
      <Icon aria-hidden size={28} strokeWidth={1.5} className="text-azure-600" />
      <Heading level={level} className="text-subheading">{heading}</Heading>
      <p className="max-w-lede text-body text-neutral-600">{body}</p>
      {action ? (
        <ButtonLink href={action.href} icon="arrow" className="mt-2">
          {action.label}
        </ButtonLink>
      ) : null}
      {children ? <div className="mt-2">{children}</div> : null}
    </div>
  );
}

/** Hermelie's footer: her note and three columns on navy. */
export function Footer({ note, columns, home = "/" }: { note: string; columns: { heading: string; links: { label: string; href: string; external?: boolean }[] }[]; home?: string }) {
  return (
    <footer className="on-dark bg-navy text-paper">
      <Wrap className="flex flex-col gap-12 py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="flex flex-col items-start gap-4">
            <Link href={home} className="-m-2 rounded-control p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- an SVG lockup, drawn at its own size */}
              <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo/arctrips-lockup-white.svg`} alt="ArcTrips" width={713} height={116} className="h-8 w-auto" />
            </Link>
            <p className="max-w-xs text-body text-azure-200">{note}</p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((c) => (
              <div key={c.heading} className="flex flex-col gap-4">
                <h2 className="text-body font-semibold text-paper">{c.heading}</h2>
                <ul className="flex flex-col gap-2.5">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className="text-body text-azure-200 transition-colors hover:text-paper hover:underline" {...(l.external ? { target: "_blank", rel: "noopener" } : {})}>
                        {l.label}
                        {l.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p className="border-t border-paper/15 pt-6 text-small text-azure-200">© {new Date().getFullYear()} ArcTrips. All rights reserved.</p>
      </Wrap>
    </footer>
  );
}
