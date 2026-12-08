"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { IconButton } from "../buttons-and-links";
import { EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { formatDateLong, formatDateRange, formatMoney } from "../lib/format";
import { addDays, parseIso, weekday, weekdays } from "./calendarMath";
import { agendaIcon, barTone, calendarStateWord, dotTone, todayChip } from "./calendarTones";
import type { CalendarAgendaDay, CalendarAgendaItem, CalendarEmpty, CalendarError } from "./calendarTypes";

export type CalendarAgendaProps = {
  /** First day of the week shown (a Sunday). */
  weekStart: string;
  /** The seven days of the week. */
  days: CalendarAgendaDay[];
  selected: string;
  today: string;
  onSelect: (date: string) => void;
  /** Called when a day row is pressed, to open the caller's BottomSheet. */
  onOpenDay: (date: string) => void;
  onWeekChange?: (weekStart: string) => void;
  label: string;
  state?: DataState;
  onRetry?: () => void;
  empty?: CalendarEmpty;
  error?: CalendarError;
};

const defaultEmpty: CalendarEmpty = { title: "No days to show", body: "Bookings and blocked dates for this week appear here." };
const defaultError: CalendarError = { title: "The week did not load", body: "Nothing was lost. Your bookings and blocked dates are safe." };

const skeletonDays = [0, 1, 2, 3, 4, 5, 6];
const skeletonRows = [0, 1, 2];
const itemBase = "flex min-h-tap w-full items-center gap-3 rounded-control border px-3 py-2 text-left transition-colors duration-150 ease-arc";

function ItemBody({ item }: { item: CalendarAgendaItem }) {
  const Icon = agendaIcon[item.kind];
  return (
    <>
      <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-control font-medium">{item.label}</span>
        {item.sublabel ? <span className="truncate text-control-sm font-normal">{item.sublabel}</span> : null}
      </span>
    </>
  );
}

/**
 * The phone version of the calendar: a week strip and a list of the week's days
 * with what is booked on each. Pressing a day row opens that day. Use it below
 * 768px in place of ResourceTimeline and MonthGrid. Client component.
 */
export default function CalendarAgenda({
  weekStart,
  days,
  selected,
  today,
  onSelect,
  onOpenDay,
  onWeekChange,
  label,
  state = "ready",
  onRetry,
  empty = defaultEmpty,
  error = defaultError,
}: CalendarAgendaProps) {
  const rows = useRef(new Map<string, HTMLLIElement>());
  const weekLabel = formatDateRange(weekStart, addDays(weekStart, 6));

  const weekHeader = (
    <div className="flex items-center justify-between gap-2">
      <IconButton icon={ChevronLeft} label="Previous week" variant="outline" disabled={!onWeekChange} onClick={() => onWeekChange?.(addDays(weekStart, -7))} />
      <p aria-live="polite" className="text-control font-medium tabular-nums text-neutral-900">
        {weekLabel}
      </p>
      <IconButton icon={ChevronRight} label="Next week" variant="outline" disabled={!onWeekChange} onClick={() => onWeekChange?.(addDays(weekStart, 7))} />
    </div>
  );

  if (state === "loading") {
    return (
      <div role="group" aria-label={label} aria-busy="true" className="flex w-full flex-col gap-4">
        <p className="sr-only">Loading week</p>
        <div aria-hidden="true" className="flex flex-col gap-4">
          <div className="flex gap-1">
            {skeletonDays.map((d) => (
              <div key={d} className="flex min-h-tap min-w-0 flex-1 flex-col items-center gap-2 py-1">
                <Skeleton width="1/2" height={4} />
                <Skeleton shape="circle" height={6} />
              </div>
            ))}
          </div>
          {skeletonRows.map((r) => (
            <div key={r} className="flex flex-col gap-3 rounded-card border border-neutral-150 p-4">
              <Skeleton width="1/2" height={6} />
              <Skeleton shape="block" height={12} />
            </div>
          ))}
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

  return (
    <div role="group" aria-label={label} className="flex w-full flex-col gap-4">
      {weekHeader}
      <div role="group" aria-label="Days of the week" className="flex gap-1">
        {days.map((day) => {
          const isSelected = day.date === selected;
          const isToday = day.date === today;
          const hasConflict = day.items.some((item) => item.kind === "conflict");
          const dot = dotTone[hasConflict ? "conflict" : day.state];
          const names = day.items.length ? `, ${day.items.length === 1 ? "1 item" : `${day.items.length} items`}` : "";
          return (
            <button
              key={day.date}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${formatDateLong(day.date)}, ${hasConflict ? "double booking" : calendarStateWord[day.state]}${names}${isToday ? ", today" : ""}`}
              onClick={() => {
                onSelect(day.date);
                rows.current.get(day.date)?.scrollIntoView({ block: "nearest" });
              }}
              className={[
                "flex min-h-tap min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-control py-1 transition-colors duration-150 ease-arc",
                isSelected ? "bg-azure-100 ring-2 ring-inset ring-azure-600" : "hover:bg-neutral-50",
              ].join(" ")}
            >
              <span aria-hidden="true" className="text-control-sm text-neutral-600">
                {weekdays[weekday(day.date)].letter}
              </span>
              <span aria-hidden="true" className={isToday ? todayChip : "flex size-6 items-center justify-center text-control font-semibold tabular-nums text-neutral-900"}>
                {parseIso(day.date).d}
              </span>
              <span aria-hidden="true" className={["size-2 rounded-full", dot].join(" ")} />
            </button>
          );
        })}
      </div>
      <ul className="flex flex-col gap-3">
        {days.map((day) => {
          const isToday = day.date === today;
          return (
            <li
              key={day.date}
              ref={(el) => {
                if (el) rows.current.set(day.date, el);
                else rows.current.delete(day.date);
              }}
              aria-current={isToday ? "date" : undefined}
              className="flex scroll-mt-4 flex-col overflow-hidden rounded-card border border-neutral-150 bg-paper"
            >
              <button
                type="button"
                onClick={() => onOpenDay(day.date)}
                aria-label={`${formatDateLong(day.date)}${isToday ? ", today" : ""}. Open day`}
                className="flex min-h-tap w-full flex-col gap-1 px-4 py-3 text-left transition-colors duration-150 ease-arc hover:bg-neutral-50"
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span className="text-subtitle font-semibold text-neutral-900">{formatDateLong(day.date)}</span>
                  {day.price !== undefined ? <span className="text-control tabular-nums text-neutral-900">{formatMoney(day.price)}</span> : null}
                </span>
                {day.items.length === 0 ? <span className="text-control text-neutral-600">Nothing booked</span> : null}
              </button>
              {day.items.length ? (
                <ul className="flex flex-col gap-2 px-4 pb-4">
                  {day.items.map((item) => {
                    const className = [itemBase, barTone[item.tone]].join(" ");
                    return (
                      <li key={item.id}>
                        {item.href ? (
                          <Link href={item.href} className={className}>
                            <ItemBody item={item} />
                          </Link>
                        ) : item.onClick ? (
                          <button type="button" onClick={() => item.onClick?.(item)} className={className}>
                            <ItemBody item={item} />
                          </button>
                        ) : (
                          <div className={className}>
                            <ItemBody item={item} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
