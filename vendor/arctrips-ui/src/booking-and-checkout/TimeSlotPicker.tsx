"use client";

import type { LucideIcon } from "lucide-react";
import { useId, useRef, type KeyboardEvent } from "react";
import { Badge, EmptyState, Skeleton, type BadgeProps, type BadgeTone } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { Caption, Heading } from "../typography";
import { formatDate, formatDuration, formatTime } from "../lib/format";
import { addDays } from "./calendarDates";

/** A status word on a row. Every word comes from the caller, so the picker holds no seat counts or scarcity copy. */
export type TimeSlotBadge = { label: string; tone: BadgeTone; icon: LucideIcon };

export type TimeSlot = {
  /** 24-hour "HH:mm". */
  time: string;
  available: boolean;
  /** 24-hour "HH:mm". Rows print it after the duration as "ends 2:30pm". */
  endsAt?: string;
  badge?: TimeSlotBadge;
  /** A third line on a row, for example why a departure is not bookable. */
  detail?: string;
  /** The price on a row, already written, for example the output of formatPrice. */
  priceLabel?: string;
};

export type TimeSlotPickerProps = {
  /** ISO date the departures are on. */
  date: string;
  /** 24-hour "HH:mm" times. */
  slots: TimeSlot[];
  value: string | null;
  onChange: (time: string) => void;
  /** Hours. Adds "Each trip is 8 hours." under the heading. */
  durationHours?: number;
  /** rows is a full width radio row per departure. pills is the compact wrapped layout. */
  layout?: "rows" | "pills";
  state?: DataState;
  onRetry?: () => void;
};

const rowBase =
  "flex w-full flex-col gap-1 rounded-control border p-4 text-left transition-colors duration-150 ease-arc";
const rowClass = {
  rest: "border-neutral-150 bg-paper hover:border-azure-600",
  selected: "border-azure-600 bg-azure-100",
  full: "border-neutral-150 bg-paper opacity-60 cursor-not-allowed",
} as const;

const slotBase =
  "inline-flex min-h-tap items-center rounded-full border px-4 text-control font-semibold tabular-nums transition-colors duration-150 ease-arc";
const slotClass = {
  rest: "border-neutral-200 text-neutral-900 hover:bg-azure-100 active:bg-azure-200",
  selected: "border-azure-600 bg-azure-600 text-paper hover:bg-azure-700 active:bg-azure-800",
  full: "border-neutral-200 text-neutral-400 line-through cursor-not-allowed",
} as const;

const skeletonPills = [0, 1, 2, 3];
const skeletonRows = [0, 1, 2];

/**
 * Departure times for a trip on a chosen date, as a radio group. Arrow keys
 * move between the open times and skip the full ones. No seat counts and no
 * scarcity copy. Client component.
 */
export default function TimeSlotPicker({ date, slots, value, onChange, durationHours, layout = "rows", state = "ready", onRetry }: TimeSlotPickerProps) {
  const headingId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const dayLabel = formatDate(date);

  if (state === "loading") {
    return (
      <div aria-busy="true" className="flex flex-col gap-4">
        <p className="sr-only">Loading departure times</p>
        <div className="flex flex-col gap-2">
          <div className="w-1/2">
            <Skeleton height={8} />
          </div>
          {durationHours !== undefined ? (
            <div className="w-1/3">
              <Skeleton />
            </div>
          ) : null}
        </div>
        {layout === "rows" ? (
          <div className="flex flex-col gap-3">
            {skeletonRows.map((row) => (
              <Skeleton key={row} shape="block" height={24} />
            ))}
          </div>
        ) : (
          <div className="flex min-h-12 flex-wrap items-center gap-2">
            {skeletonPills.map((pill) => (
              <div key={pill} className="w-24">
                <Skeleton height={12} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (state === "error") {
    return <EmptyState tone="error" title="Times did not load" body="Nothing was lost. Your date is still chosen." onRetry={onRetry} />;
  }

  if (state === "empty" || slots.length === 0) {
    return <EmptyState title={`No departures on ${dayLabel}`} body={`Try ${formatDate(addDays(date, 1))} or another date.`} />;
  }

  const openIndexes = slots.flatMap((slot, i) => (slot.available ? [i] : []));
  const selectedIndex = slots.findIndex((slot) => slot.time === value && slot.available);
  const tabbable = selectedIndex >= 0 ? selectedIndex : (openIndexes[0] ?? -1);

  function choose(index: number) {
    onChange(slots[index].time);
    buttons.current[index]?.focus();
  }

  function move(from: number, step: 1 | -1) {
    const position = openIndexes.indexOf(from);
    choose(openIndexes[(position + step + openIndexes.length) % openIndexes.length]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (openIndexes.length === 0) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(index, 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      choose(openIndexes[0]);
    } else if (event.key === "End") {
      event.preventDefault();
      choose(openIndexes[openIndexes.length - 1]);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Heading level={4} id={headingId}>
          {`Departures on ${dayLabel}`}
        </Heading>
        {durationHours !== undefined ? <Caption>{`Each trip is ${formatDuration(durationHours)}.`}</Caption> : null}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={headingId}
        className={layout === "rows" ? "flex flex-col gap-3" : "flex min-h-12 flex-wrap items-center gap-2"}
      >
        {slots.map((slot, index) => {
          const selected = slot.available && slot.time === value;
          const tone = !slot.available ? "full" : selected ? "selected" : "rest";
          const common = {
            ref: (node: HTMLButtonElement | null) => {
              buttons.current[index] = node;
            },
            type: "button" as const,
            role: "radio" as const,
            "aria-checked": selected,
            "aria-disabled": slot.available ? undefined : true,
            tabIndex: index === tabbable ? 0 : -1,
            onClick: () => {
              if (slot.available) onChange(slot.time);
            },
            onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => onKeyDown(event, index),
          };
          if (layout === "pills") {
            return (
              <button key={slot.time} {...common} className={[slotBase, slotClass[tone]].join(" ")}>
                {formatTime(slot.time)}
                {slot.available ? null : <span className="sr-only">, full</span>}
              </button>
            );
          }
          const length = [durationHours !== undefined ? formatDuration(durationHours) : null, slot.endsAt ? `ends ${formatTime(slot.endsAt)}` : null]
            .filter(Boolean)
            .join(", ");
          return (
            <button key={slot.time} {...common} className={[rowBase, rowClass[tone]].join(" ")}>
              <span className="flex w-full items-center gap-3">
                <span
                  aria-hidden="true"
                  className={[
                    "flex size-5 shrink-0 items-center justify-center rounded-full border",
                    selected ? "border-azure-600" : "border-neutral-200",
                  ].join(" ")}
                >
                  {selected ? <span className="size-2.5 rounded-full bg-azure-600" /> : null}
                </span>
                <span className="text-title font-semibold tabular-nums text-neutral-900">{formatTime(slot.time)}</span>
                {slot.badge ? (
                  <span className="ml-auto">
                    <Badge {...({ tone: slot.badge.tone, icon: slot.badge.icon, children: slot.badge.label } as BadgeProps)} />
                  </span>
                ) : null}
              </span>
              {length ? <span className="pl-8 text-control text-neutral-600">{length}</span> : null}
              {slot.detail || slot.priceLabel ? (
                <span className="flex w-full items-baseline justify-between gap-4 pl-8">
                  <span className="text-control text-neutral-600">{slot.detail}</span>
                  {slot.priceLabel ? <span className="shrink-0 text-body font-medium tabular-nums text-neutral-900">{slot.priceLabel}</span> : null}
                </span>
              ) : null}
              {slot.available || slot.badge ? null : <span className="sr-only">, full</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
