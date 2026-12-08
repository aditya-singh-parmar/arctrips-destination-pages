import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronRight, type LucideIcon } from "lucide-react";
import { Badge } from "./Button";
import { cx, type Level, type Photo } from "../cx";
import { Heading } from "../Heading";

/* Shared mechanics. The whole card is one link (the title's link stretched over it), the photo eases in on
   hover, and keyboard focus draws one ring round the card. */
const stretch = "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none";
const focusRing = "rounded-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-azure-600";
const zoom = "object-cover transition-transform duration-700 ease-out-expo motion-safe:group-hover:scale-[1.04]";

function Media({ photo, aspect, sizes, priority, children }: { photo: Photo; aspect: string; sizes: string; priority?: boolean; children?: React.ReactNode }) {
  return (
    <div className={cx("relative overflow-hidden rounded-card bg-neutral-100", aspect)}>
      <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes={sizes} className={zoom} />
      {children}
    </div>
  );
}

/**
 * A place: region, destination, itinerary. Photo, an optional meta line ("7 days, Tofino and Ucluelet"), the
 * name, one line, and "Explore <name>". No box: the photo is the card. Without an href it reads "Coming soon".
 */
export function DestinationCard({ photo, title, text, meta, href, cta, level = 3, priority, sizes = "(min-width: 1024px) 560px, (min-width: 640px) 50vw, 100vw", aspect = "aspect-3/2" }: { photo: Photo; title: string; text?: string; meta?: string; href?: string; cta?: string; level?: Level; priority?: boolean; sizes?: string; aspect?: string }) {
  return (
    <article className={cx("group relative flex h-full flex-col gap-5", href && focusRing)}>
      <Media photo={photo} aspect={aspect} sizes={sizes} priority={priority} />
      <div className="flex flex-1 flex-col gap-2">
        {meta ? <p className="text-body text-neutral-600 tabular-nums">{meta}</p> : null}
        <Heading level={level} className="text-subheading">
          {href ? (
            <Link href={href} className={stretch}>
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        {text ? <p className="text-body text-neutral-600">{text}</p> : null}
        <p className="mt-auto pt-1">
          {href ? (
            <span className="inline-flex items-center gap-1.5 text-body text-azure-700 group-hover:text-azure-800 group-hover:underline">
              {cta ?? `Explore ${title}`}
              <ArrowRight aria-hidden size={17} strokeWidth={1.75} className="transition-transform duration-200 ease-out-expo group-hover:translate-x-0.5" />
            </span>
          ) : (
            <Badge>Coming soon</Badge>
          )}
        </p>
      </div>
    </article>
  );
}

/**
 * An activity, a season, a wildlife species: a photo, then the name, one line about it, when to go and
 * "Explore <name>". The last two sit on the tile's floor, so a row lines up. Portrait from 640px, landscape on a
 * phone. One type size under the name, so the tile adds no style to a section.
 */
export function Tile({ photo, title, text, meta, href, cta, level = 3, aspect = "aspect-4/3 sm:aspect-4/5", sizes = "(min-width: 1024px) 380px, 50vw" }: { photo: Photo; title: string; text?: string; meta?: string; href?: string; cta?: string; level?: Level; aspect?: string; sizes?: string }) {
  return (
    <article className={cx("group relative flex h-full flex-col gap-5", href && focusRing)}>
      <Media photo={photo} aspect={aspect} sizes={sizes} />
      <div className="flex flex-1 flex-col gap-2">
        <Heading level={level} className="text-subheading">
          {href ? (
            <Link href={href} className={stretch}>
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        {text ? <p className="line-clamp-2 text-body text-neutral-700">{text}</p> : null}
        <div className="mt-auto flex flex-col gap-2 pt-1">
          {meta ? (
            <p className="flex min-w-0 items-center gap-2 text-body text-neutral-600" title={meta}>
              <CalendarDays aria-hidden size={17} strokeWidth={1.75} className="shrink-0 text-azure-600" />
              <span className="truncate">{meta}</span>
            </p>
          ) : null}
          {href ? (
            <p>
              <span className="inline-flex items-center gap-1.5 text-body text-azure-700 group-hover:text-azure-800 group-hover:underline">
                {cta ?? `Explore ${title.toLowerCase()}`}
                <ArrowRight aria-hidden size={17} strokeWidth={1.75} className="transition-transform duration-200 ease-out-expo group-hover:translate-x-0.5" />
              </span>
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/** A guide in a list: photo at the left, the guide type, the title, one line, "Read guide". */
export function GuideRow({ photo, kind, title, text, href, level = 3 }: { photo: Photo; kind: string; title: string; text: string; href?: string; level?: Level }) {
  return (
    <li className="border-b border-neutral-150 py-8 first:pt-0 last:border-0 last:pb-0">
      <article className={cx("group relative grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:items-center sm:gap-10", href && focusRing)}>
        <Media photo={photo} aspect="aspect-3/2" sizes="(min-width: 640px) 440px, 100vw" />
        <div className="flex flex-col gap-2">
          <p className="text-body text-neutral-600">{kind}</p>
          <Heading level={level} className="text-subheading">
            {href ? (
              <Link href={href} className={stretch}>
                {title}
              </Link>
            ) : (
              title
            )}
          </Heading>
          <p className="text-body text-neutral-600">{text}</p>
          <p className="pt-1">
            {href ? (
              <span className="inline-flex items-center gap-1.5 text-body text-azure-700 group-hover:underline">
                Read guide
                <ArrowRight aria-hidden size={17} strokeWidth={1.75} className="transition-transform duration-200 ease-out-expo group-hover:translate-x-0.5" />
              </span>
            ) : (
              <Badge>Guide coming soon</Badge>
            )}
          </p>
        </div>
      </article>
    </li>
  );
}

/** Three or four reasons, each an icon, a title and a sentence, on hairlines. Not boxes. */
export function FeatureList({ items, level = 3 }: { items: { icon: LucideIcon; title: string; text: string }[]; level?: Level }) {
  return (
    <ul className={cx("grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2", items.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
      {items.map((it) => (
        <li key={it.title} className="flex flex-col gap-3 border-t border-neutral-200 pt-6">
          <it.icon aria-hidden size={26} strokeWidth={1.5} className="text-azure-600" />
          <Heading level={level} className="text-subheading">{it.title}</Heading>
          <p className="text-body text-neutral-600">{it.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** A row of three captioned photographs under a hero: what the place looks like, before any words. */
export function PhotoStrip({ items }: { items: { photo: Photo; caption: string }[] }) {
  return (
    <ul className="grid grid-cols-3 gap-3 md:gap-6">
      {items.map((it) => (
        <li key={it.caption}>
          <figure className="flex flex-col gap-3">
            <div className="relative aspect-4/3 overflow-hidden rounded-card bg-neutral-100">
              <Image src={it.photo.src} alt={it.photo.alt} fill sizes="(min-width: 1024px) 380px, 33vw" className="object-cover" />
            </div>
            <figcaption className="text-body text-neutral-700">{it.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

/**
 * A dense list row: a thumbnail, the name, one line. For long lists (fifteen towns, every guide) where a grid of
 * cards would be noise. The whole row is the link.
 */
export function ListRow({ photo, title, text, meta, href }: { photo?: Photo; title: string; text?: string; meta?: string; href: string }) {
  return (
    <li className="border-b border-neutral-150 last:border-0">
      <Link href={href} className="group flex min-h-tap items-center gap-4 py-3">
        {photo ? (
          <span className="relative aspect-4/3 w-20 shrink-0 overflow-hidden rounded-control bg-neutral-100 sm:w-24">
            <Image src={photo.src} alt="" fill sizes="96px" className="object-cover" />
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          {meta ? <span className="text-small text-neutral-600">{meta}</span> : null}
          <span className="text-body font-semibold text-neutral-900 group-hover:text-azure-700 group-hover:underline">{title}</span>
          {text ? <span className="line-clamp-2 text-body text-neutral-600">{text}</span> : null}
        </span>
        <ChevronRight aria-hidden size={18} strokeWidth={1.75} className="shrink-0 text-neutral-400 transition-transform duration-200 ease-out-expo group-hover:translate-x-0.5 group-hover:text-azure-600" />
      </Link>
    </li>
  );
}
