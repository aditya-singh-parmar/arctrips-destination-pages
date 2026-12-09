import Image from "next/image";
import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { ArrowLink, ButtonLink } from "./Button";
import { Wrap } from "./Section";
import { cx, type Level, type Photo } from "../cx";
import { Heading } from "../Heading";

type Action = { label: string; href: string };

/**
 * The landing hero: one photograph, full bleed, most of the first screen, with the h1, one line and two actions
 * set on it at the left edge of the content column. A navy fade under the words keeps them readable on any photo
 * (D-37, replacing the navy panel of D-32). Two type sizes: display and body.
 */
export function PhotoHero({ photo, heading, lede, primary, secondary, level = 1 }: { photo: Photo; heading: string; lede: string; primary: Action; secondary?: Action; level?: Level }) {
  return (
    <section className="on-dark relative isolate flex min-h-[min(88svh,820px)] items-end overflow-hidden bg-navy text-paper">
      <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="-z-10 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-navy/85 via-navy/35 to-transparent" />
      <div aria-hidden className="absolute inset-y-0 left-0 -z-10 w-full bg-linear-to-r from-navy/45 to-transparent md:w-2/3" />
      <Wrap className="w-full pt-32 pb-12 md:pb-20">
        <div className="flex max-w-2xl flex-col items-start gap-5">
          <Heading level={level} className="text-display text-balance text-paper">{heading}</Heading>
          <p className="max-w-lede text-body text-paper/90">{lede}</p>
          <div className="flex w-full flex-col items-stretch gap-3 pt-3 sm:w-auto sm:flex-row sm:items-center sm:gap-6">
            <ButtonLink href={primary.href} variant="inverse">
              {primary.label}
            </ButtonLink>
            {secondary ? (
              <ArrowLink href={secondary.href} tone="paper" className="justify-center py-2.5 sm:justify-start">
                {secondary.label}
              </ArrowLink>
            ) : null}
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/**
 * The destination hero (Hermelie's Vancouver Island page): words at the left, the photograph at the right,
 * the breadcrumb above. Two type sizes: display and body; the lede is body in ink.
 */
export function SplitHero({ crumbs, heading, lede, body, place, more, photo, level = 1, below }: { crumbs?: ReactNode; heading: string; lede: string; body?: string; place?: string; more?: Action; photo: Photo; level?: Level; below?: ReactNode }) {
  return (
    <section className="bg-paper pt-6 pb-section md:pt-8">
      <Wrap className="flex flex-col gap-8 md:gap-10">
        {crumbs}
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-12 lg:gap-16">
          <div className="flex flex-col gap-5">
            <Heading level={level} className="text-display">{heading}</Heading>
            <p className="text-body text-neutral-900">{lede}</p>
            {body ? <p className="max-w-measure text-body text-neutral-700">{body}</p> : null}
            {place || more ? (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
                {place ? (
                  <p className="inline-flex items-center gap-2 text-body text-neutral-600">
                    <MapPin aria-hidden size={17} strokeWidth={1.75} className="text-azure-600" />
                    {place}
                  </p>
                ) : null}
                {more ? (
                  <a href={more.href} className="text-body text-azure-700 underline decoration-azure-300 hover:decoration-azure-700">
                    {more.label}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className={cx("relative aspect-4/3 overflow-hidden rounded-card bg-neutral-100 md:aspect-1/1 lg:aspect-5/4")}>
            <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" />
          </div>
        </div>
        {below}
      </Wrap>
    </section>
  );
}

/**
 * The top of a list page (Destinations, Travel guides, Search, Itineraries): the h1 and one line, no photo.
 * The content follows in the next section without a second gap.
 */
export function PageIntro({ heading, lede, children, level = 1 }: { heading: string; lede?: string; children?: ReactNode; level?: Level }) {
  return (
    <section className="bg-paper pt-10 pb-8 md:pt-14 md:pb-10">
      <Wrap className="flex flex-col gap-4">
        <Heading level={level} className="max-w-4xl text-display">{heading}</Heading>
        {lede ? <p className="max-w-lede text-body text-neutral-600">{lede}</p> : null}
        {children}
      </Wrap>
    </section>
  );
}
