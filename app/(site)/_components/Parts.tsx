/* Sections the town, island and province pages share, from the approved living map design (D-50). */
import Image from "next/image";
import Link from "next/link";
import { Bus, CalendarDays, Car, Clock, CloudRain, MapPin, Plane, Route, Ship, Sparkles, Users, type LucideIcon } from "lucide-react";
import { ArrowLink } from "../../../ds/components/Button";
import { DestinationCard } from "../../../ds/components/Cards";
import { Accordion } from "../../../ds/components/Content";
import { JsonLd } from "../../../ds/components/JsonLd";
import { Section, SectionHeader } from "../../../ds/components/Section";
import { cx, type Photo } from "../../../ds/cx";
import type { Article, Itinerary, Town } from "../_lib/model";
import { route } from "../_lib/urls";

export const ICON: Record<string, LucideIcon> = { place: MapPin, route: Route, star: Sparkles, calendar: CalendarDays, clock: Clock, people: Users, rain: CloudRain, car: Car, ferry: Ship, plane: Plane, bus: Bus };

export const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** Up to four photographs set together, filling the height of the words beside them. */
export function Mosaic({ photos }: { photos: Photo[] }) {
  const L = photos.slice(0, 4);
  if (!L.length) return null;
  return (
    <div className={`lm-mosaic lm-n${L.length}`}>
      {L.map((p) => (
        <div key={p.src} className="lm-pic">
          <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1080px) 290px, 50vw" />
        </div>
      ))}
    </div>
  );
}

/** Facts one under another, each with its icon. */
export function IconList({ items }: { items: { icon: string; term: string; value: string }[] }) {
  return (
    <ul>
      {items.map((f) => {
        const I = ICON[f.icon] ?? Sparkles;
        return (
          <li key={f.term} className="flex gap-4 border-t border-neutral-150 py-4 last:pb-0">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-control bg-azure-100 text-azure-700">
              <I size={20} strokeWidth={1.75} />
            </span>
            <div>
              <p className="font-semibold text-neutral-900">{f.term}</p>
              <p className="text-neutral-700">{f.value}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Words in one column, photographs in the other. */
export function Beside({ children, photos, className }: { children: React.ReactNode; photos: Photo[]; className?: string }) {
  return (
    <div className={cx("grid grid-cols-1 gap-8", photos.length > 0 && "lg:grid-cols-2 lg:gap-14", className)}>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
      <Mosaic photos={photos} />
    </div>
  );
}

export function SeasonCards({ cards }: { cards: { name: string; months: string; text: string; photo: Photo; href?: string; bestFor?: string }[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <li key={c.name} className={cx("group relative flex flex-col gap-3 rounded-card", c.href && "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-azure-600")}>
          <div className="lm-pic">
            <Image src={c.photo.src} alt={c.photo.alt} fill sizes="(min-width: 1024px) 285px, (min-width: 640px) 50vw, 100vw" className="motion-safe:group-hover:scale-[1.04]" />
          </div>
          <div>
            <h3 className="text-subheading">{c.href ? <Link href={c.href} className="after:absolute after:inset-0 after:content-[''] group-hover:underline focus-visible:outline-none">{c.name}</Link> : c.name}</h3>
            <p className="text-neutral-600">{c.months}</p>
            <p className="mt-2 text-neutral-700">{c.text}</p>
            {c.bestFor ? <p className="mt-2 text-neutral-900">{`Best for: ${c.bestFor.charAt(0).toLowerCase()}${c.bestFor.slice(1)}`}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

const REASONS: Record<number, string> = { 3: "lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4", 5: "sm:grid-cols-2 lg:grid-cols-5", 6: "sm:grid-cols-2 lg:grid-cols-3" };
/** Reasons to go: photographs side by side, each with its words beneath. */
export function Reasons({ items }: { items: { title: string; text: string; photo?: Photo }[] }) {
  return (
    <ul className={cx("grid grid-cols-1 gap-x-5 gap-y-9", REASONS[items.length])}>
      {items.map((r, i) => (
        <li key={r.title} className={cx("flex flex-col gap-3", items.length === 5 && i === 0 && "sm:max-lg:col-span-2")}>
          {r.photo ? (
            <div className={cx("lm-pic", items.length === 5 && i === 0 && "sm:max-lg:aspect-2/1")}>
              <Image src={r.photo.src} alt={r.photo.alt} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" />
            </div>
          ) : null}
          <h3 className="text-subheading">{r.title}</h3>
          <p className="text-neutral-700">{r.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** An answer as it was written: paragraphs, and lists where it has them. */
export function Answer({ text }: { text: string }) {
  const L = text.split("\n"), out: React.ReactNode[] = [];
  for (let i = 0; i < L.length; i++) {
    if (!L[i].startsWith("- ")) {
      out.push(<p key={i}>{L[i]}</p>);
      continue;
    }
    const items: string[] = [];
    while (L[i]?.startsWith("- ")) items.push(L[i++].slice(2));
    i--;
    out.push(<ul key={i} className="flex list-disc flex-col gap-1.5 pl-5 marker:text-azure-600">{items.map((t) => <li key={t}>{t}</li>)}</ul>);
  }
  return <div className="flex flex-col gap-3 text-body text-neutral-700">{out}</div>;
}
/** The same answer in one line, for search engines. */
export const flat = (t: string) => t.replace(/\n- /g, " ").replace(/\n/g, " ");

/** Photographs that carry their own title: guides, activities. When a row would end short, the first tiles take two
    places each, so every row is full. */
export function PhotoTiles({ items, tall = false }: { items: { title: string; meta?: string; text?: string; photo: Photo; href: string }[]; tall?: boolean }) {
  const n = items.length, c = n < 4 ? n : ((tall ? [4, 3] : [5, 4, 3]).find((x) => n % x === 0) ?? 4), wide = (c - (n % c)) % c;
  const cols: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };
  return (
    <ul className={cx("grid grid-cols-2 gap-2 sm:gap-3", cols[c])}>
      {items.map((it, i) => {
        const big = i < wide, odd = n % 2 === 1 && i === 0;
        return (
          <li key={it.href} className={cx(odd && "max-lg:col-span-2", big && "lg:col-span-2")}>
            <Link href={it.href} className={cx("lm-tile h-full", odd ? "max-lg:aspect-2/1" : "max-sm:aspect-4/5 max-lg:aspect-square", n < 3 ? "lg:aspect-2/1" : big ? (tall ? "lg:aspect-3/2" : "lg:aspect-8/5") : n === 3 ? "lg:aspect-4/3" : tall ? "lg:aspect-3/4" : "lg:aspect-4/5")}>
              <Image src={it.photo.src} alt={it.photo.alt} fill sizes={big ? "(min-width: 1024px) 560px, 100vw" : "(min-width: 1024px) 300px, 50vw"} />
              <span>
                {it.title}
                {it.meta ? <small>{it.meta}</small> : null}
                {it.text ? <small className="mt-1 max-lg:hidden">{it.text}</small> : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const SHORT: Record<string, string> = { "how-to-plan-a-bc-trip-from-the-us": "Plan a BC Vacation from the US", "vancouver-island-travel-tips": "15 Travel Tips for Vancouver Island", "how-to-choose-a-vacation-rental-on-vancouver-island": "How to Choose a Vacation Rental" };
/** A guide's name without its subtitle: "Best Restaurants in Tofino: Where to Eat..." is a mouthful on a tile. */
export const shortTitle = (t: string) => t.replace(/^(How to Get to .+?) from .*/, "$1").split(/[:?] /)[0].replace(/^(Do You Need .*Tofino|Tofino vs Ucluelet)$/, "$1") + (/^[^:]*\? /.test(t) ? "?" : "");
/** Pages that read as a guide to a town but live with its activities (one URL per subject). */
const ALSO: Record<string, { title: string; activity: string }[]> = { tofino: [{ title: "Best Beaches in Tofino", activity: "beaches" }] };
/** A town's guides as tiles. */
export const townGuides = (town: Town, guides: Article[]) => [
  ...guides.map(guideTile),
  ...(ALSO[town.id] ?? []).flatMap((x) => {
    const ta = town.activities.find((a) => a.activity === x.activity), photo = ta?.hero ?? ta?.places.find((p) => p.photo)?.photo;
    return photo ? [{ title: x.title, photo, href: route.activity(town.id, x.activity) }] : [];
  }),
];
export const guideTile = (a: Article) => ({ title: SHORT[a.slug] ?? shortTitle(a.title), photo: a.hero, href: route.article(a) });

/** The trip's own name ("Highlights of Victoria"). A plan without one, or whose name counts other days than the trip has, uses its title. */
const COUNT = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];
export const tripName = (t: Itinerary) => {
  const name = t.paces.relaxed.name.replace(/(?<=\S )(From|To|In|On|The|And|Of|Via)(?= )/g, (w) => w.toLowerCase()), said = COUNT.indexOf(name.split(" ")[0]);
  return name && name.length < 64 && (said < 1 || !/ Days? /.test(name) || said === t.days) ? name : t.title.replace(/^\d+-Day /, "");
};

export function TripCards({ trips, titles = false }: { trips: Itinerary[]; titles?: boolean }) {
  return (
    <ul className={cx("grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2", trips.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-6")}>
      {trips.map((i, k) => (
        <li key={i.slug} className={trips.length === 4 ? undefined : cx(k < (3 - (trips.length % 3)) % 3 * 2 && trips.length % 3 !== 0 && trips.length !== 1 ? "lg:col-span-3" : "lg:col-span-2", trips.length % 2 === 1 && k === 0 && "sm:max-lg:col-span-2")}>
          <DestinationCard photo={i.hero} title={titles ? i.title : tripName(i)} meta={days(i.days)} href={route.itinerary(i.slug)} cta="Read the itinerary" aspect={trips.length % 2 === 1 && k === 0 && trips.length !== 1 ? "aspect-3/2 sm:max-lg:aspect-2/1" : undefined} />
        </li>
      ))}
    </ul>
  );
}

/** Heading and photograph at the left, questions at the right; every answer is in the page. */
export function Questions({ heading = "Frequently asked questions", items, photo, schema = true, id = "questions" }: { heading?: string; items: { question: string; answer: string }[]; photo?: Photo; schema?: boolean; id?: string }) {
  if (!items.length) return null;
  return (
    <Section id={id} ground="sunken">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <div className="flex flex-col gap-6">
          <SectionHeader heading={heading} align="start" />
          {photo && items.length > 3 ? (
            <div className={cx("relative overflow-hidden rounded-card bg-neutral-100 max-lg:aspect-2/1 lg:sticky lg:top-32 lg:max-h-[560px]", items.length < 8 ? "lg:aspect-4/3" : "lg:aspect-4/5")}>
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" />
            </div>
          ) : null}
        </div>
        <Accordion level={3} items={items.map((f, i) => ({ id: `${id}-${i}`, title: f.question, content: <Answer text={f.answer} /> }))} />
      </div>
      {schema ? <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: flat(f.answer) } })) }} /> : null}
    </Section>
  );
}

/** Two photographs beside a page's title. */
export function Pair({ photos }: { photos: Photo[] }) {
  if (!photos.length) return null;
  return (
    <div className={cx("grid min-h-75 gap-3 lg:min-h-90", photos.length > 1 && "grid-cols-[3fr_2fr]")}>
      {photos.slice(0, 2).map((p) => (
        <div key={p.src} className="relative overflow-hidden rounded-card bg-neutral-100">
          <Image src={p.src} alt={p.alt} fill priority sizes="(min-width: 1080px) 360px, 60vw" className="object-cover" />
        </div>
      ))}
    </div>
  );
}

export const More = ({ href, children }: { href: string; children: string }) => (
  <p className="mt-8">
    <ArrowLink href={href}>{children}</ArrowLink>
  </p>
);
