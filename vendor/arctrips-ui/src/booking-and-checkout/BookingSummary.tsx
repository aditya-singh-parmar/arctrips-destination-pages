import { CalendarDays, Clock, Users, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Button } from "../buttons-and-links";
import { Skeleton, StatusBadge } from "../feedback-and-status";
import { bookingStatusMeta } from "../feedback-and-status/status";
import { categoryMeta } from "../lib/categories";
import { formatCount, formatDate, formatDateRange, formatDuration, formatTime, nightsBetween } from "../lib/format";
import type { Booking, BookingStatus } from "../lib/types";
import PriceBreakdown, { type PriceBreakdownProps } from "./PriceBreakdown";

export type BookingSummaryProps = {
  booking: Pick<Booking, "listing" | "start" | "end" | "departure" | "guests" | "lines"> & { status?: BookingStatus; code?: string };
  /** Sits under the price, for example a primary Button or a CancellationPolicy summary. */
  footer?: ReactNode;
  state?: "loading" | "ready";
  /** The label of the total row. Defaults to "Total"; a request says "Total if accepted". */
  totalLabel?: string;
  /** false replaces the price with a quiet plate, for a booking that has no price to show. */
  showPrice?: boolean;
  /** The words on that plate. */
  noPriceText?: string;
  /** lifted rests on a navy tinted shadow. flat keeps the hairline only, for a page that is all flat. */
  variant?: "lifted" | "flat";
  /** Lines to clamp the title to, or false for the whole title. */
  clampTitle?: 2 | 3 | false;
  /** 24-hour time. Adds a check in fact to a stay. */
  checkIn?: string;
  /** 24-hour time. Adds a check out fact to a stay. */
  checkOut?: string;
  /** Adds a 44px "Change" link under the facts. */
  changeHref?: string;
  changeLabel?: string;
  /** Passed to the price: size of the total, the rule above it, cents and the due plate. */
  priceProps?: Pick<PriceBreakdownProps, "totalSize" | "emphasis" | "cents" | "note" | "duePlate" | "totalCode">;
};

const surface = {
  lifted: "rounded-card border border-neutral-150 bg-paper p-6 shadow-lift",
  flat: "rounded-card border border-neutral-150 bg-paper p-6",
} as const;

function Fact({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="flex h-5 shrink-0 items-center text-neutral-600">
        <Icon size={14} strokeWidth={2} aria-hidden="true" />
      </span>
      <dt className="sr-only">{label}</dt>
      <dd className="min-w-0 text-control tabular-nums text-neutral-900">{children}</dd>
    </div>
  );
}

/**
 * The card beside checkout and on a booking page: the listing, the dates, the
 * guests and the price. A stay shows its nights; a trip shows its departure
 * time and length. Server component. `BookingSummary.MobileBar` is the fixed
 * bottom bar that keeps the total on a phone.
 */
export default function BookingSummary({
  booking,
  footer,
  state = "ready",
  totalLabel,
  showPrice = true,
  noPriceText = "Your total shows once you choose your dates.",
  variant = "lifted",
  clampTitle = 2,
  checkIn,
  checkOut,
  changeHref,
  changeLabel = "Change",
  priceProps,
}: BookingSummaryProps) {
  if (state === "loading") {
    return (
      <div className={surface[variant]}>
        <div aria-busy="true" className="flex flex-col gap-6">
          <p className="sr-only">Loading your booking</p>
          <div className="flex gap-4">
            <div className="w-16 shrink-0">
              <Skeleton shape="block" aspect="square" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton width="1/3" />
              <Skeleton lines={2} />
            </div>
          </div>
          <div className="flex flex-col gap-2 rounded-control bg-neutral-50 p-3">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex h-5 items-center">
                <div className="w-1/2">
                  <Skeleton />
                </div>
              </div>
            ))}
          </div>
          <PriceBreakdown lines={booking.lines} state="loading" />
        </div>
      </div>
    );
  }

  const { listing, start, end, departure, guests, lines, status, code } = booking;
  const meta = categoryMeta[listing.category];
  const CategoryIcon = meta.icon;
  const isStay = listing.category === "stay";
  const photo = listing.photos[0];
  const clamp = clampTitle === false ? "" : clampTitle === 3 ? "line-clamp-3" : "line-clamp-2";

  return (
    <div className={surface[variant]}>
      <div className="flex flex-col gap-6">
        <div className="flex gap-4">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-control">
            <Image src={photo.src} alt="" fill sizes="64px" className="object-cover" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {status || code ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {status ? <StatusBadge meta={bookingStatusMeta[status]} /> : null}
                {code ? <span className="font-mono text-control text-neutral-600">{code}</span> : null}
              </div>
            ) : null}
            <p className={["text-panel text-neutral-900", clamp].filter(Boolean).join(" ")}>{listing.title}</p>
            <p className="flex min-w-0 items-center gap-2 text-control text-neutral-600">
              <CategoryIcon size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{`${meta.label} in ${listing.place}`}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <dl className="flex flex-col gap-2 rounded-control bg-neutral-50 p-3">
            {isStay ? (
              <>
                <Fact icon={CalendarDays} label="Dates">
                  {`${formatDateRange(start, end)}, ${formatCount(nightsBetween(start, end), "night", "nights")}`}
                </Fact>
                {checkIn ? (
                  <Fact icon={Clock} label="Check in">
                    {`Check in ${formatTime(checkIn)}${checkOut ? `, check out ${formatTime(checkOut)}` : ""}`}
                  </Fact>
                ) : null}
              </>
            ) : (
              <>
                <Fact icon={CalendarDays} label="Date">
                  {formatDate(start)}
                </Fact>
                {departure ? (
                  <Fact icon={Clock} label="Departs">
                    {`Departs ${formatTime(departure)}${listing.durationHours !== undefined ? `, ${formatDuration(listing.durationHours)}` : ""}`}
                  </Fact>
                ) : null}
              </>
            )}
            <Fact icon={Users} label="Guests">
              {formatCount(guests, "guest", "guests")}
            </Fact>
          </dl>
          {changeHref ? (
            <div className="-ml-3">
              <Button variant="ghost" size="sm" href={changeHref}>
                {changeLabel}
              </Button>
            </div>
          ) : null}
        </div>
        {showPrice ? (
          <PriceBreakdown lines={lines} totalLabel={totalLabel} {...priceProps} />
        ) : (
          <p className="rounded-control bg-neutral-50 p-4 text-control font-medium text-neutral-900">{noPriceText}</p>
        )}
        {footer ? <div className="flex flex-col gap-4">{footer}</div> : null}
      </div>
    </div>
  );
}

export type BookingSummaryMobileBarProps = {
  /** For example "Total". */
  label: string;
  /** A written price, for example the output of PriceTag. */
  amount: ReactNode;
  /** The primary Button. */
  action: ReactNode;
  /** fixed pins the bar to the bottom of the window below md. static lays it in the flow, for a docs page. */
  position?: "fixed" | "static";
};

/**
 * The bar that keeps the total and the primary action in reach on a phone:
 * a muted label over the amount, the action on the right. Fixed to the bottom
 * below md; give the page 96px of bottom room and pass bottomOffset="bar" to ToastRegion.
 */
function MobileBar({ label, amount, action, position = "fixed" }: BookingSummaryMobileBarProps) {
  const placement = position === "fixed" ? "fixed inset-x-0 bottom-0 z-40 md:hidden" : "";
  return (
    <div className={["flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-neutral-150 bg-paper px-4 py-3 shadow-raise", placement].filter(Boolean).join(" ")}>
      <p className="flex shrink-0 flex-col">
        <span className="text-control text-neutral-600">{label}</span>
        <span className="whitespace-nowrap text-subtitle font-semibold tabular-nums text-neutral-900">{amount}</span>
      </p>
      {/* When the total and the action do not fit side by side, the action takes the next row. */}
      <div className="flex grow justify-end">{action}</div>
    </div>
  );
}

BookingSummary.MobileBar = MobileBar;
