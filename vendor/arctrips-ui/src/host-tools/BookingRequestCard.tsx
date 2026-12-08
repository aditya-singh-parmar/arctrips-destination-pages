"use client";

import { ArrowRight, Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, ButtonGroup } from "../buttons-and-links";
import { BookingStatus, PriceBreakdown } from "../booking-and-checkout";
import { Alert, Badge } from "../feedback-and-status";
import { FormField, Select, TextArea } from "../forms";
import { Avatar, Card } from "../data-display";
import { Dialog } from "../overlays";
import { Caption, Heading, Text } from "../typography";
import { formatCount, formatDate, formatDateRange, formatMoneyCents, formatTime } from "../lib/format";
import type { Booking, PriceLine } from "../lib/types";

export type BookingRequestPhase = "accepting" | "declining" | "accepted" | "declined" | "error";

export type BookingRequestCardProps = {
  booking: Booking;
  /** The guest's note. */
  message?: string;
  /** ISO date time. The reply window is a business rule that comes from data. */
  respondBy?: string;
  onAccept: () => Promise<void>;
  /** The note is passed only when askForNote is on and the host wrote one. */
  onDecline: (reason: string, note?: string) => Promise<void>;
  declineReasons: string[];
  /** full is the tall card with the answer buttons. compact is one list row: one primary Accept per view, the rest compact. */
  density?: "full" | "compact";
  /** Who reads the card. A host sees "Waiting for you". */
  viewer?: "guest" | "host";
  /** The figure on the right of a compact row, or in the full card. For a host it is what they receive. */
  amount?: number;
  /** The words under the amount, for example "fare to you". */
  amountLabel?: string;
  /** Full density only. The host's own price lines. Without amount and lines a guest viewer sees the booking's lines. */
  lines?: PriceLine[];
  /** Compact only. Makes the whole row a link to the request. */
  href?: string;
  /** Adds an optional note to the guest in the decline dialog. */
  askForNote?: boolean;
  /** Docs only: holds the card in one state so a state grid can show it. */
  forceState?: BookingRequestPhase;
};

type Phase = "idle" | BookingRequestPhase;

const acceptError = "The request was not accepted. Nothing changed. Try again.";
const declineError = "The request was not declined. Nothing changed. Try again.";

/**
 * A booking request waiting for the host's answer. It shows no contact
 * details for the guest and no countdown. Client component.
 */
export default function BookingRequestCard({ booking, message, respondBy, onAccept, onDecline, declineReasons, density = "full", viewer = "guest", amount, amountLabel, lines, href, askForNote = false, forceState }: BookingRequestCardProps) {
  const [phase, setPhase] = useState<Phase>(forceState ?? "idle");
  const [failed, setFailed] = useState<"accept" | "decline">("accept");
  const [declineOpen, setDeclineOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [reasonError, setReasonError] = useState<string | undefined>();

  const firstName = booking.guestName.split(" ")[0];
  const busy = phase === "accepting" || phase === "declining";
  const closed = phase === "accepted" || phase === "declined";
  const isDay = booking.start === booking.end;
  const when = isDay
    ? `${formatDate(booking.start)}${booking.departure ? `, ${formatTime(booking.departure)}` : ""}`
    : formatDateRange(booking.start, booking.end);

  async function accept() {
    if (busy) return;
    setPhase("accepting");
    try {
      await onAccept();
      setPhase("accepted");
    } catch {
      setFailed("accept");
      setPhase("error");
    }
  }

  async function confirmDecline() {
    if (busy) return;
    if (!reason) {
      setReasonError(`Choose a reason so ${firstName} knows what happened.`);
      return;
    }
    setDeclineOpen(false);
    setPhase("declining");
    try {
      await onDecline(reason, note.trim() || undefined);
      setPhase("declined");
    } catch {
      setFailed("decline");
      setPhase("error");
    }
  }

  function openDecline() {
    if (busy) return;
    setReasonError(undefined);
    setDeclineOpen(true);
  }

  const status =
    viewer === "host" ? (
      <Badge tone="warning" icon={Clock}>
        Waiting for you
      </Badge>
    ) : (
      <BookingStatus status="requested" />
    );

  const replyBy = respondBy ? `Reply by ${formatDate(respondBy)}, ${formatTime(respondBy.slice(11, 16))}` : null;

  if (density === "compact") {
    const inner = (
      <>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="text-body font-semibold text-neutral-900">{firstName}</p>
            {status}
          </div>
          <p className="text-control tabular-nums text-neutral-600">
            {booking.listing.title}, {when}, {formatCount(booking.guests, "guest", "guests")}, {booking.code}
          </p>
          {replyBy ? <p className="text-control tabular-nums text-neutral-600">{replyBy}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {amount !== undefined ? (
            <div className="flex flex-col items-end">
              <p className="text-body font-semibold tabular-nums text-neutral-900">{formatMoneyCents(amount)}</p>
              {amountLabel ? <p className="text-control text-neutral-600">{amountLabel}</p> : null}
            </div>
          ) : null}
          {href ? <ArrowRight size={16} strokeWidth={2} aria-hidden="true" className="text-neutral-600 transition-transform duration-200 ease-arc motion-safe:group-hover:translate-x-1" /> : null}
        </div>
      </>
    );
    const rowClass = "group flex min-h-11 flex-col gap-3 rounded-card border border-neutral-150 bg-paper p-4 sm:flex-row sm:items-center";
    return href ? (
      <Link href={href} className={`${rowClass} transition-colors duration-200 ease-arc hover:bg-azure-100`}>
        {inner}
      </Link>
    ) : (
      <div className={rowClass}>{inner}</div>
    );
  }

  return (
    <Card>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Avatar name={booking.guestName} size="md" />
          <div className="flex min-w-40 flex-1 flex-col">
            <p className="text-control font-semibold text-neutral-900">{firstName}</p>
            {replyBy && !closed ? <Caption tabular>{replyBy}</Caption> : null}
          </div>
          {closed ? null : status}
        </div>

        <div className="flex flex-col gap-2">
          <Heading level={3}>{booking.listing.title}</Heading>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <Text size="small" tone="muted" tabular>
              {when}
            </Text>
            <Text size="small" tone="muted" tabular>
              {formatCount(booking.guests, "guest", "guests")}
            </Text>
          </div>
        </div>

        {message ? (
          <div className="flex flex-col gap-2 rounded-control bg-neutral-50 p-4">
            <Caption>Note from {firstName}</Caption>
            <p className="text-body text-neutral-800">{message}</p>
          </div>
        ) : null}

        {amount !== undefined ? (
          <div className="flex items-baseline justify-between gap-4 rounded-control bg-neutral-50 p-4">
            <p className="text-control text-neutral-600">{amountLabel ? amountLabel.charAt(0).toUpperCase() + amountLabel.slice(1) : "Total"}</p>
            <p className="text-subtitle font-semibold tabular-nums text-neutral-900">{formatMoneyCents(amount)}</p>
          </div>
        ) : null}
        {lines ? <PriceBreakdown lines={lines} totalSize="panel" totalLabel={amountLabel ? amountLabel.charAt(0).toUpperCase() + amountLabel.slice(1) : undefined} /> : amount === undefined && viewer === "guest" ? <PriceBreakdown lines={booking.lines} totalSize="panel" /> : null}

        {phase === "error" ? <Alert tone="error" title={failed === "accept" ? acceptError : declineError} /> : null}

        {phase === "accepted" ? <BookingStatus status="confirmed" variant="banner" detail="You accepted this request." /> : null}
        {phase === "declined" ? <BookingStatus status="cancelled" variant="banner" detail={`You declined this request. ${firstName} sees the reason you chose.`} /> : null}

        {closed ? null : (
          <ButtonGroup align="start" stack="mobile" label="Answer this request">
            <Button onClick={accept} loading={phase === "accepting"} disabled={phase === "declining"}>
              Accept request
            </Button>
            <Button variant="outline" onClick={openDecline} loading={phase === "declining"} disabled={phase === "accepting"}>
              Decline
            </Button>
          </ButtonGroup>
        )}
      </div>

      <Dialog
        open={declineOpen}
        onClose={() => setDeclineOpen(false)}
        title={`Decline ${firstName}'s request?`}
        description={`${firstName} sees the reason you choose.`}
        size="sm"
        footer={
          <ButtonGroup align="end">
            <Button variant="outline" onClick={() => setDeclineOpen(false)}>
              Keep request
            </Button>
            <Button variant="destructive" onClick={confirmDecline}>
              Decline request
            </Button>
          </ButtonGroup>
        }
      >
        <div className="flex flex-col gap-4">
        <FormField label="Reason for declining" error={reasonError} required>
          {(f) => (
            <Select
              id={f.id}
              name="declineReason"
              emptyOption="Choose a reason"
              options={declineReasons.map((r) => ({ value: r, label: r }))}
              value={reason}
              invalid={f.invalid}
              aria-describedby={f.describedBy}
              aria-required={f.required}
              onChange={(e) => {
                setReason(e.target.value);
                setReasonError(undefined);
              }}
            />
          )}
        </FormField>
        {askForNote ? (
          <FormField label={`Note to ${firstName}`} hint="Optional. Say what would work instead." optional>
            {(f) => <TextArea id={f.id} name="declineNote" rows={3} value={note} aria-describedby={f.describedBy} onChange={(e) => setNote(e.target.value)} />}
          </FormField>
        ) : null}
        </div>
      </Dialog>
    </Card>
  );
}
