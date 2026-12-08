/* The pieces Hermelie's province and Vancouver Island designs repeat (2026-12-04, D-32): an explore card, a
   portrait tile, a guide row, the stay band and the FAQ block. Built from the tokens; her uppercase labels become
   plain sentence-case text (design law). */
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@arctrips/ui/buttons-and-links";
import { Accordion } from "@arctrips/ui/data-display";
import { Section } from "@arctrips/ui/layout-and-surfaces";
import { SectionIntro } from "@arctrips/ui/typography";
import type { Photo } from "@arctrips/ui/lib/types";
import type { ReactNode } from "react";

const focus = "focus-visible:outline-none";
const ring = "pointer-events-none absolute -inset-2 rounded-card ring-azure-600/50 group-has-focus-visible:ring-3";

/** Photo, name, one line and an "Explore" link. With no href the card says it is coming soon and links nowhere. */
export function ExploreCard({ photo, title, text, meta, href, cta, priority = false, wide = false }: { photo: Photo; title: string; text?: string; meta?: string; href?: string; cta?: string; priority?: boolean; wide?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-neutral-150 bg-paper">
      <div className={`relative bg-neutral-100 ${wide ? "aspect-3/2 md:aspect-21/9" : "aspect-3/2"}`}>
        <Image src={photo.src} alt="" fill priority={priority} sizes={wide ? "100vw" : "(min-width: 1024px) 50vw, 100vw"} className="object-cover transition-transform duration-300 ease-arc motion-safe:group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        {meta ? <p className="text-body text-neutral-600">{meta}</p> : null}
        <h3 className="text-panel text-neutral-900">
          {href ? (
            <Link href={href} className={`after:absolute after:inset-0 ${focus}`}>
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        {text ? <p className="text-body text-neutral-600">{text}</p> : null}
        <p className={`mt-auto inline-flex items-center gap-1.5 pt-2 text-body font-semibold ${href ? "text-azure-600 group-hover:text-azure-700" : "text-neutral-600"}`}>
          {href ? cta ?? `Explore ${title}` : "Coming soon"}
          {href ? <ArrowRight aria-hidden size={16} strokeWidth={2} className="transition-transform duration-150 ease-arc group-hover:translate-x-0.5" /> : null}
        </p>
      </div>
      {href ? <span aria-hidden className={ring} /> : null}
    </article>
  );
}

/** A portrait photo with the activity or season name under it. */
export function Tile({ photo, title, text, href, aspect = "aspect-3/4" }: { photo: Photo; title: string; text?: string; href: string; aspect?: string }) {
  return (
    <article className="group relative flex flex-col gap-3">
      <div className={`relative ${aspect} overflow-hidden rounded-card bg-neutral-100 shadow-media`}>
        <Image src={photo.src} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-300 ease-arc motion-safe:group-hover:scale-105" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-panel text-neutral-900">
          <Link href={href} className={`underline-offset-4 after:absolute after:inset-0 group-hover:underline ${focus}`}>
            {title}
          </Link>
        </h3>
        {text ? <p className="text-body text-neutral-600">{text}</p> : null}
      </div>
      <span aria-hidden className={ring} />
    </article>
  );
}

/** A guide as a row: photo left, the guide type, title, one line, Read guide. Without an href it is coming soon. */
export function GuideRow({ photo, kind, title, text, href }: { photo: Photo; kind: string; title: string; text: string; href?: string }) {
  return (
    <li className="group relative grid grid-cols-1 gap-4 border-b border-neutral-150 py-6 first:pt-0 sm:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] sm:gap-8">
      <div className="relative aspect-3/2 overflow-hidden rounded-card bg-neutral-100">
        <Image src={photo.src} alt="" fill sizes="(min-width: 640px) 30vw, 100vw" className="object-cover transition-transform duration-300 ease-arc motion-safe:group-hover:scale-105" />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-body text-neutral-600">{kind}</p>
        <h3 className="text-panel text-neutral-900">
          {href ? (
            <Link href={href} className={`after:absolute after:inset-0 ${focus}`}>
              {title}
            </Link>
          ) : (
            title
          )}
        </h3>
        <p className="text-body text-neutral-600">{text}</p>
        <p className={`inline-flex items-center gap-1.5 pt-1 text-body font-semibold ${href ? "text-azure-600 group-hover:text-azure-700" : "text-neutral-600"}`}>
          {href ? "Read guide" : "Guide coming soon"}
          {href ? <ArrowRight aria-hidden size={16} strokeWidth={2} className="transition-transform duration-150 ease-arc group-hover:translate-x-0.5" /> : null}
        </p>
      </div>
      {href ? <span aria-hidden className={ring} /> : null}
    </li>
  );
}

/** Section heading, centered lede, content, and the closing button her designs put under each list. */
export function Block({ id, heading, lede, ground, children, more }: { id?: string; heading: string; lede?: string; ground?: "sunken"; children: ReactNode; more?: { label: string; href: string } }) {
  return (
    <Section id={id} ground={ground} className={id ? "scroll-mt-48" : undefined}>
      <div className="flex flex-col gap-10">
        <SectionIntro heading={heading} lede={lede} align="center" />
        {children}
        {more ? (
          <div className="flex justify-center">
            {/* The outline button's look, allowed to wrap: her longest labels do not fit one line at 375px. */}
            <Link href={more.href} className="group inline-flex min-h-tap items-center justify-center gap-2 rounded-full border border-outline-line bg-paper px-button-x py-2 text-center text-body leading-ctrl font-medium text-heading transition-colors duration-150 ease-arc hover:bg-neutral-50 active:translate-y-px focus-visible:border-azure-600 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-azure-600/50">
              {more.label}
              <ArrowRight aria-hidden size={16} strokeWidth={2} className="shrink-0 transition-transform duration-150 ease-arc group-hover:translate-x-0.5" />
            </Link>
          </div>
        ) : null}
      </div>
    </Section>
  );
}

/** Her stay band: the photo, the heading, one sentence and Search Accommodation, on navy. */
export function StayBand({ heading, lede, photo, href, extra }: { heading: string; lede: string; photo: Photo; href: string; extra?: ReactNode }) {
  return (
    <Section ground="navy">
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
        <div className="relative aspect-4/3 overflow-hidden rounded-card">
          <Image src={photo.src} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </div>
        <SectionIntro
          heading={heading}
          lede={lede}
          tone="onNavy"
          actions={
            <>
              <Button href={href} variant="onNavy" size="lg">
                Search Accommodation
              </Button>
              {extra}
            </>
          }
        />
      </div>
    </Section>
  );
}

export function Faqs({ items, heading = "Frequently Asked Questions" }: { items: { question: string; answer: string }[]; heading?: string }) {
  return (
    <Section id="faqs" ground="sunken" className="scroll-mt-48">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <SectionIntro heading={heading} />
        <Accordion headingLevel={3} items={items.map((f, i) => ({ id: `faq-${i}`, title: f.question, content: <p className="text-body text-neutral-700">{f.answer}</p> }))} />
      </div>
    </Section>
  );
}

/** The sticky tab row under a hero, for pages whose design puts the tabs below the photo. */
export const stuckRow = "sticky top-header-bar z-30 border-b border-neutral-150 bg-paper/95 backdrop-blur-sm";
