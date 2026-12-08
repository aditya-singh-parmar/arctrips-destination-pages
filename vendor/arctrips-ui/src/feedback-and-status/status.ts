import {
  Ban,
  CalendarClock,
  CalendarDays,
  CalendarX,
  Check,
  CircleAlert,
  CircleCheck,
  CirclePause,
  CirclePlay,
  CircleX,
  Clock,
  FilePenLine,
  House,
  Lock,
  ShieldAlert,
  TimerOff,
  UserX,
  type LucideIcon,
} from "lucide-react";
import { formatDate } from "../lib/format";
import type { BookingStatus, Listing, Payout } from "../lib/types";

/** The four states every data-dependent component supports. */
export type DataState = "loading" | "empty" | "error" | "ready";

export type StatusTone = "success" | "warning" | "error" | "neutral";

export type StatusMeta = {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
  /** outline adds a 1px border in the tone colour, for a state that waits on someone. */
  emphasis?: "solid" | "outline";
};

/**
 * Whale's thirteen booking states plus staying now. The words are vertical
 * neutral: a stay, a charter and a tour read the same. Sentence case only.
 */
export const bookingStatusMeta: Record<BookingStatus, StatusMeta> = {
  draft: { label: "Draft", tone: "neutral", icon: FilePenLine },
  verification: { label: "Verification needed", tone: "warning", icon: ShieldAlert, emphasis: "outline" },
  requested: { label: "Awaiting host", tone: "warning", icon: Clock, emphasis: "outline" },
  held: { label: "Payment held", tone: "warning", icon: Lock, emphasis: "outline" },
  confirmed: { label: "Confirmed", tone: "success", icon: CircleCheck },
  active: { label: "Underway", tone: "success", icon: CirclePlay },
  staying: { label: "Staying now", tone: "success", icon: House },
  completed: { label: "Completed", tone: "success", icon: Check },
  changed: { label: "Rescheduled", tone: "warning", icon: CalendarClock },
  declined: { label: "Declined", tone: "error", icon: Ban },
  expired: { label: "Expired", tone: "neutral", icon: TimerOff },
  cancelled: { label: "Cancelled", tone: "error", icon: CircleX },
  failed: { label: "Payment failed", tone: "warning", icon: CircleAlert, emphasis: "outline" },
  noshow: { label: "No-show", tone: "error", icon: UserX },
};

export const payoutStatusMeta: Record<Payout["status"], StatusMeta> = {
  scheduled: { label: "Scheduled", tone: "neutral", icon: CalendarClock },
  sent: { label: "Sent", tone: "success", icon: CircleCheck },
  held: { label: "On hold", tone: "warning", icon: CirclePause },
};

export type AvailabilityMeta = { label: string; tone: "ocean" | "brand" | "neutral"; icon: LucideIcon };

/**
 * Availability is a season and availability signal, so it uses ocean and the
 * azure brand tint, never a status colour, and never urgency copy. An open
 * listing has no badge at all.
 */
export function availabilityMeta(listing: Pick<Listing, "availability" | "nextOpen">): AvailabilityMeta | null {
  const next = listing.nextOpen ? formatDate(listing.nextOpen) : null;
  switch (listing.availability) {
    case "open":
      return null;
    case "few-dates":
      return { label: "A few dates open", tone: "ocean", icon: CalendarDays };
    case "out-of-season":
      return { label: next ? `Opens ${next}` : "Out of season", tone: "brand", icon: CalendarClock };
    case "sold-out":
      return { label: next ? `Sold out, next open ${next}` : "Sold out", tone: "neutral", icon: CalendarX };
  }
}
