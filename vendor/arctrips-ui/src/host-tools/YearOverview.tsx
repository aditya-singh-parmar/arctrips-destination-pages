"use client";

import Link from "next/link";
import { EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { Grid } from "../layout-and-surfaces";
import { formatCount, formatMonth } from "../lib/format";
import CalendarLegend from "./CalendarLegend";
import { addDays, daysInMonth, parseIso, toIso, weekday, weekdays } from "./calendarMath";
import { yearDay } from "./calendarTones";
import type { CalendarEmpty, CalendarError, CalendarLegendItem, CalendarNight, CalendarResource } from "./calendarTypes";

export type YearOverviewProps = {
  resource: CalendarResource;
  year: number;
  today: string;
  getNight: (resourceId: string, date: string) => CalendarNight;
  /** Called with the first day of the month, "YYYY-MM-01". */
  onMonthSelect: (month: string) => void;
  /** Words for the tile footer. Default "{booked} of {total} nights booked". Booked = booked plus synced nights. */
  occupancyLabel?: (booked: number, total: number) => string;
  /** One month href builder; when given tiles are links, else buttons. */
  monthHref?: (month: string) => string;
  label: string;
  state?: DataState;
  onRetry?: () => void;
  empty?: CalendarEmpty;
  error?: CalendarError;
};

const defaultEmpty: CalendarEmpty = { title: "No listing selected", body: "Choose a listing and its year appears here." };
const defaultError: CalendarError = { title: "The year did not load", body: "Nothing was lost. Your bookings and blocked dates are safe." };
const defaultOccupancy = (booked: number, total: number) => `${booked} of ${formatCount(total, "night", "nights")} booked`;

const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const cols = { base: 1, md: 2, lg: 3 } as const;
const tileClass =
  "flex min-h-tap w-full flex-col gap-3 rounded-card border border-neutral-150 bg-paper p-4 text-left transition-colors duration-150 ease-arc hover:bg-neutral-50";

const dayCell = "flex size-6 items-center justify-center rounded-control border text-control-sm tabular-nums";

/** The key for the year: the four states always, the rest when the year has them. */
function yearKey(nights: CalendarNight[]): CalendarLegendItem[] {
  const has = (test: (n: CalendarNight) => boolean) => nights.some(test);
  const items: CalendarLegendItem[] = [
    { kind: "open", label: "Open" },
    { kind: "stay", label: "Booked on ArcTrips" },
    { kind: "synced", label: "Booked on another site" },
    { kind: "block", label: "Blocked" },
  ];
  if (has((n) => n.state === "request")) items.push({ kind: "request", label: "Request waiting" });
  if (has((n) => Boolean(n.conflict))) items.push({ kind: "conflict", label: "Conflict" });
  if (has((n) => n.state === "past")) items.push({ kind: "past", label: "Past" });
  return items;
}

/**
 * Twelve compact months for one resource. Each night is a numbered day shaded
 * by what fills it, with a key above the months and every tile saying its
 * occupancy in words, so shade is never the only signal. A tile opens that month. Client component.
 */
export default function YearOverview({
  resource,
  year,
  today,
  getNight,
  onMonthSelect,
  occupancyLabel = defaultOccupancy,
  monthHref,
  label,
  state = "ready",
  onRetry,
  empty = defaultEmpty,
  error = defaultError,
}: YearOverviewProps) {
  if (state === "loading") {
    return (
      <div role="group" aria-label={label} aria-busy="true">
        <p className="sr-only">Loading year</p>
        <div aria-hidden="true">
          <Grid cols={cols} gap={4}>
            {months.map((m) => (
              <div key={m} className="flex flex-col gap-3 rounded-card border border-neutral-150 bg-paper p-4">
                <Skeleton width="1/3" height={6} />
                <Skeleton shape="block" height={16} />
                <Skeleton width="1/2" height={4} />
              </div>
            ))}
          </Grid>
        </div>
      </div>
    );
  }

  if (state === "error") {
    return (
      <div role="group" aria-label={label}>
        <EmptyState tone="error" title={error.title} body={error.body} onRetry={onRetry} />
      </div>
    );
  }

  if (state === "empty") {
    return (
      <div role="group" aria-label={label}>
        <EmptyState title={empty.title} body={empty.body} action={empty.action} />
      </div>
    );
  }

  const yearNights = months.flatMap((m) => Array.from({ length: daysInMonth(year, m) }, (_, i) => getNight(resource.id, addDays(toIso(year, m, 1), i))));

  return (
    <div role="group" aria-label={label} className="flex flex-col gap-4">
      <CalendarLegend items={yearKey(yearNights)} label="Year key" />
      <Grid as="ul" cols={cols} gap={4}>
        {months.map((m) => {
          const first = toIso(year, m, 1);
          const total = daysInMonth(year, m);
          const offset = weekday(first);
          const nights = Array.from({ length: total }, (_, i) => getNight(resource.id, addDays(first, i)));
          const booked = nights.filter((n) => n.state === "booked" || n.state === "synced").length;
          const words = occupancyLabel(booked, total);
          const current = today.slice(0, 7) === first.slice(0, 7);
          const name = formatMonth(first);
          const inner = (
            <>
              <span className="flex items-center gap-2">
                <span className="text-subtitle font-semibold text-neutral-900">{name}</span>
                {current ? <span aria-hidden="true" className="size-2 rounded-full bg-navy" /> : null}
              </span>
              <span aria-hidden="true" className="grid grid-cols-7 justify-items-center gap-1">
                {weekdays.map((d) => (
                  <span key={d.short} className="text-control-sm text-neutral-600">
                    {d.short}
                  </span>
                ))}
                {Array.from({ length: offset }, (_, i) => (
                  <span key={`blank-${i}`} className="size-6" />
                ))}
                {nights.map((night) => (
                  <span key={night.date} className={[dayCell, yearDay[night.conflict ? "conflict" : night.state]].join(" ")}>
                    {parseIso(night.date).d}
                  </span>
                ))}
              </span>
              <span className="text-control tabular-nums text-neutral-600">{words}</span>
            </>
          );
          const name2 = `${name}, ${words}${current ? ", this month" : ""}. Open month`;
          return (
            <li key={m}>
              {monthHref ? (
                <Link href={monthHref(first)} aria-label={name2} className={tileClass}>
                  {inner}
                </Link>
              ) : (
                <button type="button" aria-label={name2} onClick={() => onMonthSelect(first)} className={tileClass}>
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </Grid>
    </div>
  );
}
