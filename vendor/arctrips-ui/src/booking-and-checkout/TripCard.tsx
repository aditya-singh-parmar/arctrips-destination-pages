import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLink, Button } from "../buttons-and-links";
import { Skeleton, StatusBadge } from "../feedback-and-status";
import { bookingStatusMeta } from "../feedback-and-status/status";
import { Heading } from "../typography";
import { categoryMeta } from "../lib/categories";
import { formatCount, formatDate, formatDateRange, formatTime } from "../lib/format";
import type { Booking } from "../lib/types";
import PriceTag from "./PriceTag";
import { priceTotal } from "./PriceBreakdown";

export type TripCardProps = {
  booking: Booking;
  /** The trip page. The title is a stretched link, so the whole card goes there. */
  href: string;
  /** The conversation with the host. Adds a "Message" button. */
  messageHref?: string;
  state?: "loading" | "ready";
  /** row is one line with no photo and no price. card is the photo card. */
  layout?: "row" | "card";
  /** One plain sentence under the facts, for example what happens next. It comes from the caller. */
  detail?: string;
  /** A row action, for example a ghost Button. It sits above the stretched link. */
  action?: ReactNode;
  /** Card layout only: a 16:9 photo, and the total beside the actions from 375. */
  compact?: boolean;
};

/** A flat row: a hairline frame that tints on hover, so a list of trips never jitters. */
const frame =
  "group relative flex flex-col gap-4 rounded-card border border-neutral-150 bg-paper p-4 transition-colors duration-150 ease-arc hover:border-neutral-200 hover:bg-neutral-50 md:flex-row";
const rowFrame =
  "group relative flex min-h-11 items-center gap-3 rounded-control border border-neutral-150 bg-paper px-4 py-3 transition-colors duration-150 ease-arc hover:bg-azure-100";
const stretchedLink =
  "after:absolute after:inset-0 after:rounded-card group-hover:underline underline-offset-4 focus-visible:outline-transparent focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-azure-600";

const rowLink = stretchedLink.replace("after:rounded-card", "after:rounded-control");

/**
 * A guest's booking in their trips list, as one row (the default) or a photo card. A stay shows its date range; a trip
 * shows its date and departure time. The total sits at the foot on the price
 * pattern, muted when the booking is cancelled. The list-level empty and error states
 * are written on the docs page. Server component.
 */
export default function TripCard({ booking, href, messageHref, state = "ready", layout = "row", detail, action, compact = false }: TripCardProps) {
  if (state === "loading" && layout === "row") {
    return (
      <div aria-busy="true" className="flex min-h-11 items-center gap-3 rounded-control border border-neutral-150 bg-paper px-4 py-3">
        <p className="sr-only">Loading your trip</p>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="w-1/2">
            <Skeleton />
          </div>
          <div className="w-1/3">
            <Skeleton />
          </div>
        </div>
        <div className="w-24">
          <Skeleton height={6} />
        </div>
      </div>
    );
  }

  if (state === "loading") {
    return (
      <div aria-busy="true" className="flex flex-col gap-4 rounded-card border border-neutral-150 bg-paper p-4 md:flex-row">
        <p className="sr-only">Loading your trip</p>
        <div className="w-full shrink-0 self-start md:w-1/3">
          <Skeleton shape="block" aspect={compact ? "16/9" : "4/3"} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="w-1/4">
            <Skeleton height={6} />
          </div>
          <Skeleton lines={2} height={6} />
          <div className="w-1/2">
            <Skeleton />
          </div>
          <div className="w-3/4">
            <Skeleton />
          </div>
          <div className="mt-auto w-1/3">
            <Skeleton height={8} />
          </div>
        </div>
      </div>
    );
  }

  const { listing, start, end, departure, guests, status, code } = booking;
  const meta = categoryMeta[listing.category];
  const CategoryIcon = meta.icon;
  const isStay = listing.category === "stay";
  const when = isStay ? formatDateRange(start, end) : departure ? `${formatDate(start)} at ${formatTime(departure)}` : formatDate(start);
  const host = listing.host.name.split(" ")[0];

  if (layout === "row") {
    return (
      <div className={rowFrame}>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="line-clamp-2 text-control font-medium text-neutral-900 md:line-clamp-1">
            <Link href={href} className={rowLink}>
              {listing.title}
            </Link>
          </p>
          <p className="text-control text-neutral-600 tabular-nums">
            <span className="whitespace-nowrap font-mono">{code}</span>
            {`, ${when}`}
          </p>
          {detail ? <p className="text-control text-neutral-600">{detail}</p> : null}
          <span className="mt-1 inline-flex self-start md:hidden">
            <StatusBadge meta={bookingStatusMeta[status]} />
          </span>
        </div>
        {action ? <div className="relative z-10 shrink-0">{action}</div> : null}
        <span className="hidden shrink-0 md:inline-flex">
          <StatusBadge meta={bookingStatusMeta[status]} />
        </span>
        <ArrowRight
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className="shrink-0 text-neutral-600 transition-transform duration-150 ease-arc motion-safe:group-hover:translate-x-0.5"
        />
      </div>
    );
  }

  const photoClass = [
    "object-cover transition-transform duration-250 ease-arc motion-safe:group-hover:scale-105",
    status === "cancelled" ? "grayscale" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={frame}>
      <div className={["relative w-full shrink-0 self-start overflow-hidden rounded-control bg-neutral-100 md:w-1/3", compact ? "aspect-16/9" : "aspect-4/3"].join(" ")}>
        <Image src={listing.photos[0].src} alt="" fill sizes="(min-width: 768px) 30vw, 100vw" className={photoClass} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <StatusBadge meta={bookingStatusMeta[status]} />
          <span className="font-mono text-control text-neutral-600">{code}</span>
        </div>
        <div className="flex flex-col gap-1">
          <Heading level={3}>
            <Link href={href} className={stretchedLink}>
              {listing.title}
            </Link>
          </Heading>
          <p className="flex items-center gap-2 text-control font-normal text-neutral-600">
            <CategoryIcon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            {`${meta.label} in ${listing.place}`}
          </p>
        </div>
        <p className="text-control font-semibold text-neutral-900 tabular-nums">{when}</p>
        <p className="text-control font-normal text-neutral-600 tabular-nums">{`${formatCount(guests, "guest", "guests")}, hosted by ${host}`}</p>
        {detail ? <p className="text-control text-neutral-600">{detail}</p> : null}
        <div className={["mt-auto flex items-end justify-between gap-x-4 gap-y-3 border-t border-neutral-150 pt-4", compact ? "flex-nowrap items-center" : "flex-wrap"].join(" ")}>
          <div className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-2">
            <ArrowLink href={href}>View trip</ArrowLink>
            {action}
            {messageHref ? (
              <Button variant="outline" size="sm" href={messageHref}>
                {`Message ${host}`}
              </Button>
            ) : null}
          </div>
          <p>
            <PriceTag amount={priceTotal(booking.lines)} unitLabel="total" size="card" tone={status === "cancelled" ? "muted" : "navy"} />
          </p>
        </div>
      </div>
    </div>
  );
}
