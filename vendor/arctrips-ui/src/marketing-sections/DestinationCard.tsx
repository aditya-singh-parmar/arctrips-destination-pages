import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PriceTag } from "../booking-and-checkout";
import { Badge } from "../feedback-and-status";
import { formatCount } from "../lib/format";
import type { Photo, Price } from "../lib/types";

export type Destination = {
  name: string;
  region: string;
  photo: Photo;
  listingsCount: number;
  href: string;
  blurb?: string;
  /** The lowest price among its listings. Shows as "From $139 per person" on the price pattern. */
  fromPrice?: Price;
};

export type DestinationCardAspect = "3/4" | "4/3" | "16/9";

export type DestinationCardProps = {
  destination: Destination;
  /** portrait (3/4) for a grid of towns, landscape (4/3) for a row, wide (16/9) for a feature. */
  aspect?: DestinationCardAspect;
  /** The words after the count. Defaults to listing and listings. A trip site might say sailing and sailings. */
  unitLabel?: { one: string; many: string };
  /** Replaces the count pill text, or null to hide the pill. */
  countLabel?: string | null;
  /** The `sizes` hint for the photo. Defaults to a three-up grid. */
  sizes?: string;
  state?: "loading" | "ready";
};

const defaultSizes = "(min-width: 1024px) 33vw, (min-width: 768px) 33vw, 100vw";

const aspectClass: Record<DestinationCardAspect, string> = { "3/4": "aspect-3/4", "4/3": "aspect-4/3", "16/9": "aspect-16/9" };

/**
 * A place to explore: a photograph with the name, one line on what is there,
 * the blurb on portrait cards only (a landscape card is too short for it), the listing count on an ocean pill and, when given, the lowest price as
 * "From $139 per person", on a 62% navy band. The whole card is one link. On
 * hover the card takes the lift shadow, the photograph settles in closer and
 * the arrow moves. Server component.
 */
export default function DestinationCard({ destination, aspect = "3/4", unitLabel = { one: "listing", many: "listings" }, countLabel, sizes = defaultSizes, state = "ready" }: DestinationCardProps) {
  if (state === "loading") {
    return (
      <div aria-busy="true" className={`relative flex w-full min-h-56 ${aspectClass[aspect]} flex-col justify-end overflow-hidden rounded-card bg-neutral-100`}>
        <span className="sr-only">Loading place</span>
        <div aria-hidden="true" className="absolute inset-0 animate-shimmer bg-neutral-100" />
        <div aria-hidden="true" className="relative z-10 flex flex-col gap-3 bg-neutral-50 p-4 lg:p-6">
          <div className="h-6 w-1/2 rounded-full bg-neutral-100" />
          <div className="h-4 w-3/4 rounded-full bg-neutral-100" />
        </div>
      </div>
    );
  }
  const { name, region, photo, listingsCount, href, blurb, fromPrice } = destination;
  const count = countLabel === undefined ? formatCount(listingsCount, unitLabel.one, unitLabel.many) : countLabel;
  return (
    <article className={`group relative flex w-full min-h-56 ${aspectClass[aspect]} flex-col justify-end overflow-hidden rounded-card bg-navy shadow-media transition-shadow duration-300 ease-arc hover:shadow-lift has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-azure-600`}>
      <div className="absolute inset-0 transition-transform duration-300 ease-arc motion-safe:group-hover:scale-105">
        <Image src={photo.src} alt="" fill sizes={sizes} className="object-cover" />
      </div>
      <div data-ground="navy" className="z-10 flex flex-col gap-2 bg-navy/62 p-4 lg:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="text-panel text-paper">
              <Link href={href} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">
                {name}
                <span className="sr-only">, {region}</span>
              </Link>
            </h3>
          </div>
          <ArrowUpRight
            size={20}
            strokeWidth={2}
            aria-hidden="true"
            className="mt-1 shrink-0 text-paper transition-transform duration-300 ease-arc group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </div>
        {blurb && aspect === "3/4" ? <p className="line-clamp-2 text-control text-paper">{blurb}</p> : null}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-1">
          {count ? (
            <Badge tone="ocean" size="sm">
              {count}
            </Badge>
          ) : (
            <span />
          )}
          {fromPrice ? (
            <p>
              <PriceTag lead="From" amount={fromPrice.amount} unit={fromPrice.unit} tone="onNavy" />
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
