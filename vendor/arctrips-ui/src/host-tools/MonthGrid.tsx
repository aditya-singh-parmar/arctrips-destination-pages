"use client";

import { useCallback, useMemo, type ReactNode } from "react";
import { EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { formatDateLong, formatMoney } from "../lib/format";
import { Bars, buildSegments, laneCount, layoutSegments, Markers, OverflowChips, type BarSegment } from "./CalendarBars";
import { addDays, daysInMonth, endOfMonth, parseIso, startOfMonth, weekday, weekdays } from "./calendarMath";
import { calendarStateWord, cellDragging, cellFocus, cellGround, cellSelected, monthRowHeight, todayChip } from "./calendarTones";
import type { CalendarBar, CalendarCell, CalendarEmpty, CalendarError, CalendarMarker, CalendarNight, CalendarOverflow, CalendarResource, CalendarSelectionProps } from "./calendarTypes";
import NightPricePopover from "./NightPricePopover";
import { useNightSelection, type Direction } from "./useNightSelection";

export type MonthGridProps = CalendarSelectionProps & {
  resource: CalendarResource;
  /** Any ISO date in the month shown. */
  month: string;
  today: string;
  getNight: (resourceId: string, date: string) => CalendarNight;
  bars: CalendarBar[];
  markers?: CalendarMarker[];
  renderCell?: (night: CalendarNight, ctx: { selected: boolean; today: boolean; inMonth: boolean }) => ReactNode;
  onOverflow?: (info: CalendarOverflow) => void;
  label: string;
  state?: DataState;
  onRetry?: () => void;
  empty?: CalendarEmpty;
  error?: CalendarError;
};

const defaultEmpty: CalendarEmpty = { title: "No listing selected", body: "Choose a listing and its month appears here." };
const defaultError: CalendarError = { title: "The month did not load", body: "Nothing was lost. Your bookings and blocked dates are safe." };

const frame = "w-full overflow-hidden rounded-card border border-neutral-150 bg-paper";
const weekRowClass = "grid grid-cols-7 gap-x-px bg-neutral-150";
const cellBase = "flex min-w-0 select-none flex-col items-start transition-colors duration-150 ease-arc";
const skeletonWeeks = [0, 1, 2, 3, 4];
const skeletonDays = [0, 1, 2, 3, 4, 5, 6];

/** Bars sit under the date and, from 768px, under the price and note too. */
const barLayer = "pointer-events-none absolute inset-x-0 top-8 bottom-1 grid grid-cols-7 auto-rows-min content-start gap-x-px gap-y-px md:top-12";
const markerLayer = "pointer-events-none absolute inset-0 grid grid-cols-7 grid-rows-1 gap-x-px";

function WeekdayHeader() {
  return (
    <div role="row" className={weekRowClass}>
      {weekdays.map((day) => (
        <div key={day.short} role="columnheader" className="flex h-8 items-center justify-center bg-paper text-control-sm font-medium text-neutral-600">
          <span aria-hidden="true">{day.short}</span>
          <span className="sr-only">{day.long}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * One resource, one month. Large cells, bars that wrap across week rows and
 * range selection by drag, Shift click or keyboard. A bar over a week boundary
 * is split into one piece per week with one accessible name and one tab stop.
 * Below 768px the cells are compact: the date and the bars, with the price in
 * the cell name. Client component.
 */
export default function MonthGrid({
  resource,
  month,
  today,
  getNight,
  bars,
  markers = [],
  renderCell,
  renderNightPrice,
  onOverflow,
  label,
  state = "ready",
  onRetry,
  empty = defaultEmpty,
  error = defaultError,
  selection,
  onSelectionChange,
  onCommit,
  onNightActivate,
  minDate,
}: MonthGridProps) {
  const first = startOfMonth(month);
  const last = endOfMonth(month);
  const monthEnd = addDays(last, 1);
  const { y, m } = parseIso(first);
  const length = daysInMonth(y, m);
  const offset = weekday(first);
  const weekCount = Math.ceil((offset + length) / 7);
  const gridStart = addDays(first, -offset);
  const floor = minDate ?? today;
  const rid = resource.id;

  const inMonth = useCallback((date: string) => date >= first && date <= last, [first, last]);
  const isSelectable = useCallback((cell: CalendarCell) => inMonth(cell.date) && cell.date >= floor && getNight(cell.resourceId, cell.date).state === "open", [inMonth, floor, getNight]);

  const neighbour = useCallback(
    (cell: CalendarCell, direction: Direction): CalendarCell | null => {
      const at = (date: string) => (inMonth(date) ? { resourceId: cell.resourceId, date } : null);
      const sunday = addDays(cell.date, -weekday(cell.date));
      switch (direction) {
        case "left":
          return at(addDays(cell.date, -1));
        case "right":
          return at(addDays(cell.date, 1));
        case "up":
          return at(addDays(cell.date, -7));
        case "down":
          return at(addDays(cell.date, 7));
        case "rowStart":
          return { resourceId: cell.resourceId, date: sunday < first ? first : sunday };
        case "rowEnd": {
          const saturday = addDays(sunday, 6);
          return { resourceId: cell.resourceId, date: saturday > last ? last : saturday };
        }
      }
    },
    [inMonth, first, last],
  );

  const initialFocus = useMemo((): CalendarCell => {
    for (let i = 0; i < length; i++) {
      const date = addDays(first, i);
      if (isSelectable({ resourceId: rid, date })) return { resourceId: rid, date };
    }
    return { resourceId: rid, date: first };
  }, [length, first, rid, isSelectable]);

  const sel = useNightSelection({
    isSelectable,
    neighbour,
    initialFocus,
    value: selection,
    onChange: onSelectionChange,
    onCommit,
    onActivate: (cell) => {
      const night = getNight(cell.resourceId, cell.date);
      if (night.barId) onNightActivate?.(night);
    },
  });

  const tabCell = sel.focusCell && inMonth(sel.focusCell.date) && sel.focusCell.resourceId === rid ? sel.focusCell : initialFocus;

  if (state === "loading") {
    return (
      <div role="group" aria-label={label} aria-busy="true" className={frame}>
        <p className="sr-only">Loading month</p>
        <div aria-hidden="true" className="flex flex-col gap-px bg-neutral-150">
          <WeekdayHeader />
          {skeletonWeeks.map((week) => (
            <div key={week} className={weekRowClass}>
              {skeletonDays.map((day) => (
                <div key={day} className={[cellBase, monthRowHeight[0], "gap-2 bg-paper p-2"].join(" ")}>
                  <Skeleton width="1/3" height={4} />
                  <Skeleton width="3/4" height={4} />
                </div>
              ))}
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

  const seen = new Set<string>();
  const weeks = Array.from({ length: weekCount }, (_, w) => {
    const weekStart = addDays(gridStart, w * 7);
    const cells = Array.from({ length: 7 }, (_, c) => addDays(weekStart, c));
    const windowStart = weekStart < first ? first : weekStart;
    const weekEnd = addDays(weekStart, 7);
    const windowEnd = weekEnd > monthEnd ? monthEnd : weekEnd;
    const segments = buildSegments(bars, rid, windowStart, windowEnd, weekStart).map((s): BarSegment => {
      const focusable = !seen.has(s.bar.id);
      return { ...s, focusable };
    });
    for (const s of segments) seen.add(s.bar.id);
    const { shown, chips } = layoutSegments(segments, weekStart);
    return { weekStart, cells, shown, chips, rowHeight: monthRowHeight[laneCount(shown, chips)], markers: markers.filter((mk) => mk.resourceId === rid && mk.date >= weekStart && mk.date < weekEnd) };
  });

  return (
    <div className={frame}>
      <div role="grid" aria-label={label} aria-rowcount={weekCount + 1} aria-colcount={7} className="flex flex-col gap-px bg-neutral-150">
        <WeekdayHeader />
        {weeks.map((week) => (
          <div key={week.weekStart} role="presentation" className="relative">
            <div role="row" className={weekRowClass}>
              {week.cells.map((date) => {
                if (!inMonth(date)) {
                  return <div key={date} role="gridcell" aria-hidden="true" className={[cellBase, week.rowHeight, "bg-neutral-50"].join(" ")} />;
                }
                const cell = { resourceId: rid, date };
                const night = getNight(rid, date);
                const selected = sel.isSelected(cell);
                const isToday = date === today;
                const selectable = isSelectable(cell);
                const price = night.price !== undefined ? formatMoney(night.price) : "no price";
                const ground = selected ? (sel.dragging ? cellDragging : cellSelected) : cellGround[night.state];
                const popover = renderNightPrice?.(night);
                const isTab = tabCell.date === date;
                return (
                  <div
                    key={date}
                    {...sel.cellProps(cell)}
                    tabIndex={isTab ? 0 : -1}
                    data-cal-cell={`${rid}|${date}`}
                    aria-label={`${formatDateLong(date)}, ${price}, ${night.label ?? calendarStateWord[night.state]}`}
                    className={[cellBase, week.rowHeight, cellFocus, ground, selectable && !selected ? "cursor-pointer hover:bg-azure-100" : "", renderNightPrice ? "relative" : ""].filter(Boolean).join(" ")}
                  >
                    {renderCell ? (
                      renderCell(night, { selected, today: isToday, inMonth: true })
                    ) : (
                      <>
                        <div className="flex h-8 w-full items-start justify-between gap-1 px-2 pt-1">
                          <span aria-hidden="true" className={isToday ? todayChip : "flex size-6 items-center justify-center text-control font-semibold tabular-nums text-neutral-900"}>
                            {parseIso(date).d}
                          </span>
                          {night.price !== undefined ? (
                            <span aria-hidden="true" className={["hidden pt-1 text-control tabular-nums md:block", night.state === "past" ? "text-neutral-500" : "text-neutral-900"].join(" ")}>
                              {formatMoney(night.price)}
                            </span>
                          ) : null}
                        </div>
                        {night.note ? (
                          <span aria-hidden="true" className="hidden truncate px-2 text-control-sm text-neutral-600 md:block">
                            {night.note}
                          </span>
                        ) : null}
                      </>
                    )}
                    {popover ? <NightPricePopover>{popover}</NightPricePopover> : null}
                  </div>
                );
              })}
            </div>
            <div className={barLayer}>
              <Bars segments={week.shown} />
              {week.chips.length ? <OverflowChips chips={week.chips} resourceId={rid} onOverflow={onOverflow} /> : null}
            </div>
            {week.markers.length ? (
              <div className={markerLayer}>
                <Markers markers={week.markers} gridStart={week.weekStart} columns={7} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
