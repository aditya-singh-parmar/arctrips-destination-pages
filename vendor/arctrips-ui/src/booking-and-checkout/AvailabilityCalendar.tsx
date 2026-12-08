"use client";

import { ChevronLeft, ChevronRight, Info } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button, IconButton } from "../buttons-and-links";
import { EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { formatCount, formatDate, formatDateLong, formatMonth, nightsBetween } from "../lib/format";
import { addDays, addMonths, addYears, daysInMonth, endOfMonth, parseIso, startOfMonth, todayIso, toIso, weekday } from "./calendarDates";

export type DateRangeValue = { start: string | null; end: string | null };

export type AvailabilityCalendarProps = {
  /** single picks one date. range picks a check in and a check out. */
  mode: "single" | "range";
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  /** How many months show side by side. Two wrap to one column when the room is narrow. */
  months?: 1 | 2;
  /** ISO date. The month shown first. Defaults to the month of value.start, then minDate. */
  initialMonth?: string;
  /** ISO date. Earlier days cannot be chosen. */
  minDate: string;
  /** ISO date. Later days cannot be chosen. */
  maxDate?: string;
  /** ISO dates that are booked or blocked. */
  unavailable?: string[];
  /** day is the 44px round date of a guest picker. tile is the roomy host cell. */
  cell?: "day" | "tile";
  /** Tile cells only. ISO dates a host set by hand: a small navy dot marks them. */
  marked?: string[];
  /** Range only. Fewer nights than this are refused, with the reason in words. */
  minNights?: number;
  /** ISO date treated as today, so demos stay the same every day. */
  today?: string;
  state?: DataState;
  onRetry?: () => void;
  /** The accessible name of the calendar. */
  label?: string;
};

/** Day names come from this constant, never from a formatter. The week starts on Sunday. */
const weekdays = [
  { short: "Su", long: "Sunday" },
  { short: "Mo", long: "Monday" },
  { short: "Tu", long: "Tuesday" },
  { short: "We", long: "Wednesday" },
  { short: "Th", long: "Thursday" },
  { short: "Fr", long: "Friday" },
  { short: "Sa", long: "Saturday" },
] as const;

const ROWS = 6;
const dayNumbers = Array.from({ length: 31 }, (_, i) => i + 1);
const rowIndexes = Array.from({ length: ROWS }, (_, i) => i);
const columnIndexes = Array.from({ length: 7 }, (_, i) => i);

const dayBase = "mx-auto flex size-tap items-center justify-center text-control tabular-nums transition-colors duration-150 ease-arc";
const dayClass = {
  blocked: "rounded-full text-neutral-400 line-through cursor-not-allowed",
  /** Before minDate or after maxDate: dimmed, not struck, because it was never on offer. */
  outside: "rounded-full text-neutral-800 opacity-50 cursor-not-allowed",
  edge: "rounded-full bg-azure-600 font-semibold text-paper hover:bg-azure-700 active:bg-azure-800",
  between: "text-azure-700 hover:bg-azure-200 active:bg-azure-250",
  open: "rounded-full text-neutral-800 hover:bg-azure-100 active:bg-azure-200",
} as const;

const tileBase =
  "relative flex min-h-24 w-full flex-col items-start justify-start rounded-control border p-2 text-control font-semibold tabular-nums transition-colors duration-150 ease-arc";
const tileClass = {
  blocked: "border-neutral-150 bg-neutral-50 text-neutral-400 line-through cursor-not-allowed",
  outside: "border-neutral-150 bg-paper text-neutral-800 opacity-50 cursor-not-allowed",
  edge: "border-azure-600 bg-azure-100 text-neutral-900 ring-2 ring-inset ring-azure-600",
  between: "border-neutral-150 bg-azure-100 text-neutral-900",
  open: "border-neutral-150 bg-paper text-neutral-900 hover:bg-azure-100",
} as const;

function monthName(iso: string): string {
  return formatMonth(iso).split(" ")[0];
}

/**
 * A month grid for picking one date or a date range, with unavailable dates
 * marked in words as well as in style. Follows the WAI-ARIA date grid pattern:
 * arrows, Home, End, Page Up and Page Down move the focus. Client component.
 */
export default function AvailabilityCalendar({
  mode,
  value,
  onChange,
  months = 1,
  initialMonth,
  minDate,
  maxDate,
  unavailable = [],
  cell = "day",
  marked = [],
  minNights,
  today: todayProp,
  state = "ready",
  onRetry,
  label = "Choose dates",
}: AvailabilityCalendarProps) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const focusRequested = useRef(false);
  const [view, setView] = useState(() => startOfMonth(initialMonth ?? value.start ?? minDate));
  const [focusIso, setFocusIso] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [clock, setClock] = useState<string | null>(null);

  useEffect(() => {
    setClock(todayIso());
  }, []);

  useEffect(() => {
    if (!focusRequested.current || !focusIso) return;
    focusRequested.current = false;
    rootRef.current?.querySelector<HTMLButtonElement>(`[data-iso="${focusIso}"]`)?.focus();
  }, [focusIso, view]);

  const today = todayProp ?? clock;
  const blocked = new Set(unavailable);
  const handSet = new Set(marked);
  const tile = cell === "tile";
  const visible = Array.from({ length: months }, (_, i) => addMonths(view, i));
  const viewStart = visible[0];
  const viewEnd = endOfMonth(visible[visible.length - 1]);

  const inBounds = (iso: string) => iso >= minDate && (!maxDate || iso <= maxDate);
  const isOpen = (iso: string) => inBounds(iso) && !blocked.has(iso);
  const inView = (iso: string) => iso >= viewStart && iso <= viewEnd;

  function firstOpenInView(): string | null {
    for (const month of visible) {
      const { y, m } = parseIso(month);
      for (const n of dayNumbers) {
        if (n > daysInMonth(y, m)) break;
        const iso = toIso(y, m, n);
        if (isOpen(iso)) return iso;
      }
    }
    return null;
  }

  const noOpenDates = firstOpenInView() === null;
  const isEmpty = state === "empty" || (state === "ready" && noOpenDates);
  const tabIso =
    focusIso && inView(focusIso) ? focusIso : value.start && inView(value.start) ? value.start : (firstOpenInView() ?? viewStart);

  const prevDisabled = viewStart <= startOfMonth(minDate);
  const nextDisabled = Boolean(maxDate) && addMonths(view, months - 1) >= startOfMonth(maxDate ?? minDate);
  const nextAfterView = addMonths(view, months);
  const canShowNext = !maxDate || startOfMonth(nextAfterView) <= maxDate;

  function goTo(nextView: string) {
    setNote(null);
    setView(nextView);
  }

  function moveFocus(target: string) {
    const clamped = target < minDate ? minDate : maxDate && target > maxDate ? maxDate : target;
    focusRequested.current = true;
    setFocusIso(clamped);
    if (clamped < viewStart) setView(startOfMonth(clamped));
    else if (clamped > viewEnd) setView(addMonths(startOfMonth(clamped), -(months - 1)));
  }

  function onDayKeyDown(event: KeyboardEvent<HTMLButtonElement>, iso: string) {
    let target: string;
    switch (event.key) {
      case "ArrowLeft":
        target = addDays(iso, -1);
        break;
      case "ArrowRight":
        target = addDays(iso, 1);
        break;
      case "ArrowUp":
        target = addDays(iso, -7);
        break;
      case "ArrowDown":
        target = addDays(iso, 7);
        break;
      case "Home":
        target = addDays(iso, -weekday(iso));
        break;
      case "End":
        target = addDays(iso, 6 - weekday(iso));
        break;
      case "PageUp":
        target = event.shiftKey ? addYears(iso, -1) : addMonths(iso, -1);
        break;
      case "PageDown":
        target = event.shiftKey ? addYears(iso, 1) : addMonths(iso, 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    moveFocus(target);
  }

  /** The first booked night inside a stay from start to end, or null. The check out day itself is not a night. */
  function firstBlockedNight(start: string, end: string): string | null {
    for (let d = start; d < end; d = addDays(d, 1)) if (blocked.has(d)) return d;
    return null;
  }

  function select(iso: string) {
    setFocusIso(iso);
    if (!inBounds(iso)) return;
    if (blocked.has(iso)) {
      setNote(`${formatDate(iso)} is not available.`);
      return;
    }
    const { start, end } = value;
    if (mode === "single" || !start || end || iso <= start) {
      setNote(null);
      onChange({ start: iso, end: null });
      return;
    }
    const bookedNight = firstBlockedNight(start, iso);
    if (bookedNight) {
      setNote(`Your stay can't include ${formatDate(bookedNight)}. That night is booked.`);
      return;
    }
    if (minNights && nightsBetween(start, iso) < minNights) {
      setNote(`This place needs at least ${formatCount(minNights, "night", "nights")}.`);
      return;
    }
    setNote(null);
    onChange({ start, end: iso });
  }

  function ariaLabelFor(iso: string): string {
    const parts = [formatDateLong(iso)];
    if (iso === today) parts.push("today");
    if (!isOpen(iso)) parts.push("unavailable");
    else if (mode === "range" && iso === value.start) parts.push("check in");
    else if (mode === "range" && iso === value.end) parts.push("check out");
    else if (iso === value.start) parts.push("selected");
    else if (mode === "range" && value.start && value.end && iso > value.start && iso < value.end) parts.push("selected");
    return parts.join(", ");
  }

  function renderMonth(month: string, index: number) {
    const { y, m } = parseIso(month);
    const titleId = `${uid}-title-${index}`;
    const offset = weekday(month);
    const length = daysInMonth(y, m);
    const first = index === 0;
    const last = index === visible.length - 1;
    return (
      <div key={month} className={["flex max-w-full flex-col gap-2", tile ? "w-full" : "w-77"].join(" ")}>
        <div className="flex items-center justify-between">
          {first ? (
            <IconButton icon={ChevronLeft} label="Previous month" size="sm" disabled={prevDisabled} onClick={() => goTo(addMonths(view, -1))} />
          ) : (
            <span aria-hidden="true" className="size-tap" />
          )}
          <p id={titleId} aria-live="polite" className="text-control font-medium text-neutral-900">
            {formatMonth(month)}
          </p>
          {last ? (
            <IconButton icon={ChevronRight} label="Next month" size="sm" disabled={nextDisabled} onClick={() => goTo(addMonths(view, 1))} />
          ) : (
            <span aria-hidden="true" className="size-tap" />
          )}
        </div>
        {isEmpty ? null : (
          <table role="grid" aria-labelledby={titleId} className={tile ? "w-full border-separate border-spacing-1" : "mx-auto"}>
            <thead>
              <tr>
                {weekdays.map((day) => (
                  <th key={day.short} scope="col" abbr={day.long} className={["pb-2 text-center text-control-sm font-normal text-neutral-600", tile ? "" : "w-tap"].join(" ")}>
                    <span aria-hidden="true">{day.short}</span>
                    <span className="sr-only">{day.long}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rowIndexes.map((row) => (
                <tr key={row}>
                  {columnIndexes.map((col) => {
                    const dayNumber = row * 7 + col - offset + 1;
                    if (dayNumber < 1 || dayNumber > length) {
                      /* The neighbouring months' dates fill the edge cells, dimmed and not focusable. */
                      const edge = parseIso(addDays(toIso(y, m, 1), dayNumber - 1)).d;
                      return (
                        <td key={col} aria-hidden="true" className={tile ? "p-0" : "h-tap w-tap p-0"}>
                          <span
                            className={
                              tile
                                ? "flex min-h-24 w-full items-start justify-start rounded-control border border-neutral-150 p-2 text-control font-semibold tabular-nums text-neutral-800 opacity-50"
                                : "mx-auto flex size-tap items-center justify-center text-control tabular-nums text-neutral-800 opacity-50"
                            }
                          >
                            {edge}
                          </span>
                        </td>
                      );
                    }
                    const iso = toIso(y, m, dayNumber);
                    return renderDay(iso, dayNumber, col);
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  function renderDay(iso: string, dayNumber: number, key: number) {
    const open = isOpen(iso);
    const isStart = iso === value.start;
    const isEnd = mode === "range" && iso === value.end;
    const banded = mode === "range" && Boolean(value.start && value.end);
    const between = banded && value.start !== null && value.end !== null && iso > value.start && iso < value.end;
    const isToday = iso === today;
    const selected = isStart || isEnd || between;
    const tone = !open ? (blocked.has(iso) ? "blocked" : "outside") : isStart || isEnd ? "edge" : between ? "between" : "open";
    /* Today is a neutral-100 chip and a heavier numeral. The aria label also says "today". */
    const todayMark = isToday && tone === "open" ? "bg-neutral-100 font-semibold text-neutral-900" : "";
    const band = banded && !tile ? (isStart ? "bg-azure-100 rounded-l-full" : isEnd ? "bg-azure-100 rounded-r-full" : between ? "bg-azure-100" : "") : "";
    if (tile) {
      return (
        <td key={key} aria-selected={selected && open ? true : undefined} className="p-0">
          <button
            type="button"
            data-iso={iso}
            tabIndex={iso === tabIso ? 0 : -1}
            aria-label={ariaLabelFor(iso)}
            aria-disabled={open ? undefined : true}
            onClick={() => select(iso)}
            onKeyDown={(event) => onDayKeyDown(event, iso)}
            className={[tileBase, tileClass[tone]].join(" ")}
          >
            {isToday ? (
              <span className="flex size-6 items-center justify-center rounded-full bg-azure-600 text-paper">{dayNumber}</span>
            ) : (
              <span className="flex h-6 items-center">{dayNumber}</span>
            )}
            {handSet.has(iso) ? <span aria-hidden="true" className="absolute right-2 top-2 size-1.5 rounded-full bg-navy" /> : null}
          </button>
        </td>
      );
    }
    return (
      <td key={key} aria-selected={selected && open ? true : undefined} className={["h-tap w-tap p-0", band].filter(Boolean).join(" ")}>
        <button
          type="button"
          data-iso={iso}
          tabIndex={iso === tabIso ? 0 : -1}
          aria-label={ariaLabelFor(iso)}
          aria-disabled={open ? undefined : true}
          onClick={() => select(iso)}
          onKeyDown={(event) => onDayKeyDown(event, iso)}
          className={[dayBase, dayClass[tone], todayMark].filter(Boolean).join(" ")}
        >
          {dayNumber}
        </button>
      </td>
    );
  }

  const shell = "flex w-full flex-col gap-4";

  if (state === "loading") {
    return (
      <div role="group" aria-label={label} aria-busy="true" className={shell}>
        <p className="sr-only">Loading availability</p>
        <div className="flex flex-wrap justify-center gap-x-8 gap-y-6">
          {visible.map((month) => (
            <div key={month} className="flex flex-col gap-2">
              <div className="flex h-tap w-77 items-center justify-center">
                <div className="w-1/3">
                  <Skeleton width="full" height={6} />
                </div>
              </div>
              <div aria-hidden="true" className="flex flex-col">
                <div className="h-8 pb-2" />
                {rowIndexes.map((row) => (
                  <div key={row} className="flex">
                    {columnIndexes.map((col) => (
                      <div key={col} className="flex size-tap items-center justify-center">
                        <Skeleton shape="circle" height={8} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="h-6" />
      </div>
    );
  }

  if (state === "error") {
    return (
      <div role="group" aria-label={label} className={shell}>
        <EmptyState tone="error" title="Availability did not load" body="Nothing was lost. Your dates are still selected." onRetry={onRetry} />
      </div>
    );
  }

  const names = visible.map(monthName).join(" and ");
  return (
    <div ref={rootRef} role="group" aria-label={label} className={shell}>
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-6">{visible.map(renderMonth)}</div>
      {isEmpty ? (
        <EmptyState
          size="sm"
          title={`No open dates in ${names}`}
          body={`Try ${monthName(nextAfterView)}, or message the host about other dates.`}
          action={
            canShowNext ? (
              <Button variant="outline" size="sm" onClick={() => goTo(addMonths(view, 1))}>
                {`Show ${monthName(nextAfterView)}`}
              </Button>
            ) : undefined
          }
        />
      ) : null}
      <p role="status" className="flex min-h-6 items-start justify-center gap-2 text-center text-control-sm text-neutral-700">
        {note ? (
          <>
            <Info size={16} strokeWidth={2} aria-hidden="true" className="mt-1 shrink-0" />
            <span>{note}</span>
          </>
        ) : null}
      </p>
    </div>
  );
}
