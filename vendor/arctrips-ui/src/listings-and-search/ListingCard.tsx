import { Bath, BedDouble, DoorOpen, CircleAlert, Clock, Heart, Info, MapPin, Moon, Ship, Star, Users, Zap, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Skeleton } from "../feedback-and-status";
import { formatCount, formatDate, formatDuration, formatMoneyCode } from "../lib/format";
import type { Host, Listing, PriceUnit } from "../lib/types";

/** What the footer panel says when a listing cannot be booked as asked. Nothing is ever dropped from results. */
export type ListingCardState =
  | { kind: "few-dates" }
  | { kind: "later"; date: string }
  | { kind: "none" }
  | { kind: "over-capacity"; limit: number }
  | { kind: "no-price" };

export type ListingCardProps = {
  listing: Listing;
  href: string;
  /** Grid is the vertical card. Row is the compact card for a list beside a map. Wide is the search result row. */
  layout?: "grid" | "row" | "wide";
  /** The image sizes hint. Set it when the card is not in a three column grid. */
  sizes?: string;
  /** For the first row of results: load the photo at once. */
  priority?: boolean;
  /** The map pin for this listing is selected. */
  selected?: boolean;
  loading?: boolean;
  /** The guest has saved this listing. Fills the heart. Only shown with onToggleSave. */
  saved?: boolean;
  /** Adds a heart button on the photo. Called with the value to save. */
  onToggleSave?: (saved: boolean) => void;
  /** The host block at the foot of the grid card. */
  showHost?: boolean;
  /** Shows a panel in the footer when the listing is not open, from its availability. Turn off where no dates are chosen. */
  showAvailability?: boolean;
  /** Overrides the panel the availability would draw. */
  state?: ListingCardState;
  /** The call to action in the footer. A card that cannot be booked reads "View details". */
  cta?: boolean;
  ctaLabel?: string;
  /** Replaces the unit in the price caption, for a price quoted for a party: "2 people". */
  priceNote?: string;
  /** Lines under the price row, for example the total or the last day to cancel. */
  footer?: ReactNode;
  /** Wide layout only: a matched passage from the listing text. */
  snippet?: ReactNode;
  /**
   * Grid layout only. "compact" reads place, title and bedrooms, beds and baths, then the rating on the left and the
   * price on the right, with no host block and no call to action: the whole card opens the listing.
   */
  arrangement?: "default" | "compact";
};

const gridSizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw";

const unitText: Record<PriceUnit, string> = { night: "per night", person: "per person", trip: "per trip", hour: "per hour" };

/** Resting ring, lift on hover, no movement. The photo eases in on hover. */
const frameBase = "group relative overflow-hidden rounded-card bg-paper ring-1 ring-neutral-900/10 transition-shadow duration-300 ease-arc hover:shadow-lift";
const photoClass = "object-cover transition-transform duration-300 ease-arc motion-safe:group-hover:scale-105";
const selectedClass = "outline-2 outline-offset-2 outline-azure-600";
const titleLinkClass =
  "after:absolute after:inset-0 focus-visible:outline-transparent focus-visible:after:rounded-card focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-azure-600";

type Fact = { icon: LucideIcon; text: string; truncate?: boolean };

/** Facts come from the data: a stay reads guests, bedrooms and minimum nights; a trip reads party size, duration and vessel. */
function factsFor(listing: Listing): Fact[] {
  const guests: Fact = { icon: Users, text: `Up to ${formatCount(listing.capacity, "guest", "guests")}` };
  const out: Fact[] = [guests];
  if (listing.category === "stay") {
    if (listing.bedrooms !== undefined) out.push({ icon: BedDouble, text: formatCount(listing.bedrooms, "bedroom", "bedrooms") });
    if (listing.minNights !== undefined) out.push({ icon: Moon, text: `${formatCount(listing.minNights, "night", "nights")} minimum` });
  } else {
    if (listing.durationHours !== undefined) out.push({ icon: Clock, text: formatDuration(listing.durationHours) });
    if (listing.vessel) out.push({ icon: Ship, text: listing.vessel, truncate: true });
  }
  return out;
}

/** The compact card's facts: bedrooms, beds and baths for a stay, when the data has them; otherwise the usual facts. */
function compactFactsFor(listing: Listing): Fact[] {
  if (listing.category !== "stay") return factsFor(listing);
  const out: Fact[] = [];
  if (listing.bedrooms !== undefined) out.push({ icon: DoorOpen, text: formatCount(listing.bedrooms, "bedroom", "bedrooms") });
  if (listing.beds !== undefined) out.push({ icon: BedDouble, text: formatCount(listing.beds, "bed", "beds") });
  if (listing.baths !== undefined) out.push({ icon: Bath, text: formatCount(listing.baths, "bath", "baths") });
  return out.length > 0 ? out : factsFor(listing);
}

function Facts({ listing, compact = false }: { listing: Listing; compact?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-control text-neutral-600">
      {(compact ? compactFactsFor(listing) : factsFor(listing)).map(({ icon: Icon, text, truncate }) => (
        <li key={text} className={["flex items-center gap-2", truncate ? "min-w-0" : ""].join(" ")}>
          <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          <span className={truncate ? "truncate" : ""}>{text}</span>
        </li>
      ))}
    </ul>
  );
}

function RatingLine({ listing }: { listing: Listing }) {
  if (!listing.rating) return <p className="text-control text-neutral-600">New on ArcTrips</p>;
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-control">
      <Star size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 fill-warning-fill text-warning-fill" />
      <span className="font-medium text-neutral-900 tabular-nums">{`${listing.rating.value.toFixed(1)}/5`}</span>
      <span className="text-neutral-600">{`(${formatCount(listing.rating.count, "review", "reviews")})`}</span>
    </p>
  );
}

function PinLine({ listing }: { listing: Listing }) {
  return (
    <p className="flex min-w-0 items-center gap-2 text-control text-neutral-600">
      <MapPin size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      <span className="truncate">{`${listing.place}, ${listing.region}`}</span>
    </p>
  );
}

function Title({ listing, href, className }: { listing: Listing; href: string; className: string }) {
  return (
    <h3 className={className}>
      <Link href={href} className={titleLinkClass}>
        {listing.title}
      </Link>
    </h3>
  );
}

/** A 44px avatar. The shared Avatar has no 44px step, so the block draws its own circle. */
function HostAvatar({ host }: { host: Host }) {
  const words = host.name.trim().split(/\s+/);
  const letters = `${words[0]?.[0] ?? ""}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase();
  return (
    <span className="relative inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-azure-100 text-control font-medium text-azure-800">
      {host.avatar ? <Image src={host.avatar.src} alt="" fill sizes="44px" className="object-cover" /> : <span aria-hidden="true">{letters}</span>}
    </span>
  );
}

function HostBlock({ host }: { host: Host }) {
  return (
    <div className="mt-auto flex items-center gap-3 rounded-control border border-neutral-150 bg-neutral-50 p-3">
      <HostAvatar host={host} />
      <p className="flex min-w-0 flex-col text-control">
        <span className="truncate font-medium text-neutral-900">{host.name}</span>
        <span className="truncate text-neutral-600">{host.place}</span>
      </p>
    </div>
  );
}

/** What the panel says, and whether it is information or a refusal. */
function panelFor(listing: Listing, state: ListingCardState): { tone: "info" | "refusal"; text: string } {
  switch (state.kind) {
    case "few-dates":
      return { tone: "info", text: listing.nextOpen ? `A few dates are open. Next open ${formatDate(listing.nextOpen)}.` : "A few dates are open." };
    case "later":
      return { tone: "info", text: `Available starting ${formatDate(state.date)}.` };
    case "none":
      return { tone: "info", text: "No open dates in the next 12 months." };
    case "over-capacity":
      return {
        tone: "refusal",
        text: listing.category === "stay" ? `Sleeps ${state.limit}. This place cannot take a bigger group.` : `Seats ${state.limit}. This trip cannot take a bigger group.`,
      };
    case "no-price":
      return { tone: "info", text: "There is no price for this group size yet." };
  }
}

/** The availability panel the listing draws by itself when showAvailability is on. */
function stateFromListing(listing: Listing): ListingCardState | undefined {
  if (listing.availability === "few-dates") return { kind: "few-dates" };
  if (listing.availability === "sold-out" || listing.availability === "out-of-season") {
    return listing.nextOpen ? { kind: "later", date: listing.nextOpen } : { kind: "none" };
  }
  return undefined;
}

function StatePanel({ listing, state }: { listing: Listing; state: ListingCardState }) {
  const { tone, text } = panelFor(listing, state);
  const Icon = tone === "refusal" ? CircleAlert : Info;
  const toneClass = tone === "refusal" ? "border border-error-600/30 bg-error-100 text-error-700" : "bg-azure-100 text-azure-800";
  return (
    <p role="status" className={`flex items-start gap-2 rounded-control p-3 text-control ${toneClass}`}>
      <Icon size={16} strokeWidth={2} aria-hidden="true" className="mt-px shrink-0" />
      <span>{text}</span>
    </p>
  );
}

type Offer = Pick<ListingCardProps, "cta" | "ctaLabel" | "priceNote" | "footer" | "state" | "showAvailability">;

function resolveState(listing: Listing, { state, showAvailability = true }: Offer): ListingCardState | undefined {
  return state ?? (showAvailability ? stateFromListing(listing) : undefined);
}

function PriceBlock({ listing, state, priceNote }: { listing: Listing; state?: ListingCardState; priceNote?: string }) {
  if (state?.kind === "no-price") return <p className="text-control text-neutral-600">No price for this group</p>;
  return (
    <p className="flex flex-col">
      <span className="text-control text-neutral-600">{`From · ${priceNote ?? unitText[listing.price.unit]}`}</span>
      <span className="text-title font-semibold text-azure-600 tabular-nums">{formatMoneyCode(listing.price.amount)}</span>
    </p>
  );
}

function Cta({ listing, href, state, cta = true, ctaLabel = "See availability" }: { listing: Listing; href: string; state?: ListingCardState } & Pick<Offer, "cta" | "ctaLabel">) {
  if (!cta) return null;
  const blocked = state !== undefined && state.kind !== "few-dates";
  return (
    <Link
      href={href}
      aria-label={`${blocked ? "View details" : ctaLabel}, ${listing.title}`}
      className={[
        "relative z-10 inline-flex h-11 shrink-0 items-center justify-center rounded-full px-6 text-body font-medium whitespace-nowrap transition duration-150 ease-arc select-none motion-safe:active:translate-y-px",
        blocked ? "border border-neutral-200 bg-paper text-neutral-900 hover:bg-neutral-50 active:bg-neutral-100" : "bg-azure-600 text-paper hover:bg-azure-600/80 active:bg-azure-700",
      ].join(" ")}
    >
      {blocked ? "View details" : ctaLabel}
    </Link>
  );
}

type SaveButtonProps = { title: string; saved: boolean; onToggle: (saved: boolean) => void };

/** A toggle: the name stays "Save ...", aria-pressed carries the state, and the fill is the second signal. */
function SaveButton({ title, saved, onToggle }: SaveButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${title}`}
      onClick={() => onToggle(!saved)}
      className="relative z-10 inline-flex size-tap shrink-0 items-center justify-center rounded-full bg-azure-100 text-azure-800 shadow-lift transition duration-150 ease-arc select-none hover:bg-azure-200 active:bg-azure-250 motion-safe:active:scale-95"
    >
      <Heart size={20} strokeWidth={2} aria-hidden="true" className={saved ? "fill-error-600 text-error-600" : ""} />
    </button>
  );
}

function CardSkeleton({ layout }: { layout: "grid" | "row" | "wide" }) {
  if (layout !== "grid") {
    return (
      <div aria-busy="true" className="flex gap-4 rounded-card bg-paper p-4 ring-1 ring-neutral-900/10">
        <span className="sr-only">Loading listing</span>
        <div className={layout === "wide" ? "w-48 shrink-0" : "w-24 shrink-0"}>
          <Skeleton shape="block" aspect={layout === "wide" ? "4/3" : "square"} />
        </div>
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton height={6} width="3/4" />
          <Skeleton height={4} width="1/2" />
          <Skeleton height={4} width="1/3" />
          <Skeleton height={8} width="1/3" />
        </div>
      </div>
    );
  }
  return (
    <div aria-busy="true" className="flex h-full flex-col overflow-hidden rounded-card bg-paper ring-1 ring-neutral-900/10">
      <span className="sr-only">Loading listing</span>
      <Skeleton shape="block" aspect="4/3" />
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-col gap-2">
          <Skeleton height={6} width="3/4" />
          <Skeleton height={4} width="1/2" />
          <Skeleton height={4} width="3/4" />
        </div>
        <Skeleton height={4} />
        <div className="mt-auto">
          <Skeleton shape="block" height={16} />
        </div>
      </div>
      <div className="flex items-end justify-between gap-4 border-t border-neutral-150 bg-neutral-50/50 p-4">
        <div className="flex w-1/3 flex-col gap-2">
          <Skeleton height={4} />
          <Skeleton height={6} />
        </div>
        <div className="w-1/3">
          <Skeleton shape="block" height={12} />
        </div>
      </div>
    </div>
  );
}

/**
 * The one card for every listing. A stay, a charter and a tour render through it the same way.
 * Server component until onToggleSave is passed: then render it from a client component.
 */
export default function ListingCard({
  listing,
  href,
  layout = "grid",
  sizes = gridSizes,
  priority = false,
  selected = false,
  loading = false,
  saved = false,
  onToggleSave,
  showHost = true,
  showAvailability = true,
  state: stateProp,
  cta = true,
  ctaLabel,
  priceNote,
  footer,
  snippet,
  arrangement = "default",
}: ListingCardProps) {
  if (loading) return <CardSkeleton layout={layout} />;
  const photo = listing.photos[0];
  const state = resolveState(listing, { state: stateProp, showAvailability });
  const save = onToggleSave ? <SaveButton title={listing.title} saved={saved} onToggle={onToggleSave} /> : null;

  if (layout === "row") {
    return (
      <article className={[frameBase, "flex gap-3 p-4 md:gap-4", selected ? selectedClass : ""].join(" ")} aria-current={selected || undefined}>
        <div className="relative aspect-square w-20 shrink-0 self-start overflow-hidden rounded-control bg-neutral-100 md:w-24">
          <Image src={photo.src} alt={photo.alt} fill sizes="96px" priority={priority} className={photoClass} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <Title listing={listing} href={href} className="min-w-0 flex-1 line-clamp-2 text-subtitle font-semibold text-neutral-900" />
            {save}
          </div>
          <RatingLine listing={listing} />
          <PinLine listing={listing} />
          <p className="text-control text-neutral-600">
            {state?.kind === "no-price" ? (
              "No price for this group"
            ) : (
              <>
                {"From "}
                <span className="font-semibold text-azure-600 tabular-nums">{formatMoneyCode(listing.price.amount)}</span>
                {` ${priceNote ?? unitText[listing.price.unit]}`}
              </>
            )}
          </p>
          {state ? <StatePanel listing={listing} state={state} /> : null}
          {footer}
        </div>
      </article>
    );
  }

  if (layout === "wide") {
    return (
      <article className={[frameBase, "flex flex-col gap-4 p-4 md:flex-row", selected ? selectedClass : ""].join(" ")} aria-current={selected || undefined}>
        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-control bg-neutral-100 md:aspect-4/3 md:w-48">
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 192px, 100vw" priority={priority} className={photoClass} />
          {save ? <div className="absolute top-3 right-3">{save}</div> : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Title listing={listing} href={href} className="min-w-0 flex-1 line-clamp-2 text-subtitle font-semibold text-neutral-900" />
            <RatingLine listing={listing} />
            <PinLine listing={listing} />
          </div>
          <Facts listing={listing} />
          {snippet ? <p className="text-control text-neutral-600">{snippet}</p> : null}
          {state ? <StatePanel listing={listing} state={state} /> : null}
          <div className="mt-auto flex flex-wrap items-end justify-between gap-4">
            <PriceBlock listing={listing} state={state} priceNote={priceNote} />
            <Cta listing={listing} href={href} state={state} cta={cta} ctaLabel={ctaLabel} />
          </div>
          {footer}
        </div>
      </article>
    );
  }

  if (arrangement === "compact") {
    return (
      <article className={[frameBase, "flex h-full flex-col", selected ? selectedClass : ""].join(" ")} aria-current={selected || undefined}>
        <div className="relative aspect-4/3 shrink-0 overflow-hidden bg-neutral-100">
          <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className={photoClass} />
          {save ? <div className="absolute top-3 right-3">{save}</div> : null}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <PinLine listing={listing} />
          <Title listing={listing} href={href} className="line-clamp-2 text-title font-medium text-neutral-900" />
          <Facts listing={listing} compact />
        </div>
        <div className="flex flex-col gap-4 border-t border-neutral-150 bg-neutral-50/50 p-4">
          <div className="flex w-full items-end justify-between gap-4">
            <RatingLine listing={listing} />
            <div className="text-right">
              <PriceBlock listing={listing} state={state} priceNote={priceNote} />
            </div>
          </div>
          {footer}
          {state ? <StatePanel listing={listing} state={state} /> : null}
        </div>
      </article>
    );
  }

  return (
    <article className={[frameBase, "flex h-full flex-col", selected ? selectedClass : ""].join(" ")} aria-current={selected || undefined}>
      <div className="relative aspect-4/3 shrink-0 overflow-hidden bg-neutral-100">
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className={photoClass} />
        {listing.instantBook ? (
          <span className="absolute top-3 left-3 inline-flex h-8 items-center gap-2 rounded-full bg-navy px-3 text-control font-medium text-paper">
            <Zap size={12} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            Instant book
          </span>
        ) : null}
        {save ? <div className="absolute top-3 right-3">{save}</div> : null}
      </div>
      <div className="flex flex-col gap-2 px-4 pt-4">
        <Title listing={listing} href={href} className="line-clamp-2 text-title font-medium text-neutral-900" />
        <RatingLine listing={listing} />
        <PinLine listing={listing} />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <Facts listing={listing} />
        {showHost ? <HostBlock host={listing.host} /> : null}
      </div>
      <div className="flex flex-col gap-4 border-t border-neutral-150 bg-neutral-50/50 p-4">
        <div className="flex w-full flex-wrap items-end justify-between gap-4">
          <PriceBlock listing={listing} state={state} priceNote={priceNote} />
          <Cta listing={listing} href={href} state={state} cta={cta} ctaLabel={ctaLabel} />
        </div>
        {footer}
        {state ? <StatePanel listing={listing} state={state} /> : null}
      </div>
    </article>
  );
}
