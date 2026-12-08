"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { formatDateLong, formatMoney, formatMonthShort } from "../lib/format";
import { Bars, buildSegments, laneCount, layoutSegments, Markers, OverflowChips } from "./CalendarBars";
import { gridCols, NIGHT_W, nightAreaWidth, type CalendarNights } from "./calendarGrid";
import { addDays, eachDay, parseIso, weekday, weekdays } from "./calendarMath";
import { calendarStateWord, cellDragging, cellFocus, cellGround, cellSelected, timelineRowHeight, todayChip } from "./calendarTones";
import type { CalendarBar, CalendarCell, CalendarEmpty, CalendarError, CalendarMarker, CalendarNight, CalendarOverflow, CalendarResource, CalendarSelectionProps } from "./calendarTypes";
import NightPricePopover from "./NightPricePopover";
import { useNightSelection, type Direction } from "./useNightSelection";

export type ResourceTimelineProps = CalendarSelectionProps & {
  resources: CalendarResource[];
  /** First visible night, ISO. */
  start: string;
  /** How many nights are drawn. */
  nights: 7 | 14 | 28;
  /** ISO date treated as today. Required so docs and tests are stable. */
  today: string;
  getNight: (resourceId: string, date: string) => CalendarNight;
  bars: CalendarBar[];
  markers?: CalendarMarker[];
  /** Replaces the cell content. Default: the price, `text-control font-semibold tabular-nums`, `text-neutral-500` on past nights. */
  renderCell?: (night: CalendarNight, ctx: { selected: boolean; today: boolean }) => ReactNode;
  onOverflow?: (info: CalendarOverflow) => void;
  /** The accessible name of the grid, for example "Calendar, 28 nights from 30 Sep". */
  label: string;
  state?: DataState;
  onRetry?: () => void;
  empty?: CalendarEmpty;
  error?: CalendarError;
  /** "screen" keeps the header and label column sticky inside a scroll region of one viewport height; "none" grows with its rows. Default "screen". */
  maxHeight?: "screen" | "none";
};

const labelCell = "w-48 shrink-0 lg:w-64";
const frame = "relative w-full overflow-auto rounded-card border border-neutral-150 bg-paper snap-x scroll-pl-48 lg:scroll-pl-64";
const heightClass = { screen: "max-h-dvh", none: "" } as const;
const skeletonRows = [0, 1, 2];

const defaultEmpty: CalendarEmpty = { title: "No listings to show", body: "Add a listing and its nights appear here." };
const defaultError: CalendarError = { title: "The calendar did not load", body: "Nothing was lost. Your bookings and blocked dates are safe." };

/**
 * Rows of resources by columns of nights with a price in every cell, bars for
 * what fills them and range selection by drag, Shift click or keyboard. One
 * scroll region holds a sticky header and a sticky label column. Client component.
 */
export default function ResourceTimeline({
  resources,
  start,
  nights,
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
  maxHeight = "screen",
  selection,
  onSelectionChange,
  onCommit,
  onNightActivate,
  minDate,
}: ResourceTimelineProps) {
  const dates = useMemo(() => eachDay(start, nights), [start, nights]);
  const endExclusive = addDays(start, nights);
  const floor = minDate ?? today;
  const scrollRef = useRef<HTMLDivElement>(null);
  const savedLeft = useRef(0);

  /* Moving the window keeps the scroll position the host had. */
  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollLeft = savedLeft.current;
  }, [start]);

  const isSelectable = useCallback((cell: CalendarCell) => cell.date >= floor && getNight(cell.resourceId, cell.date).state === "open", [getNight, floor]);

  const neighbour = useCallback(
    (cell: CalendarCell, direction: Direction): CalendarCell | null => {
      const row = resources.findIndex((r) => r.id === cell.resourceId);
      if (row < 0) return null;
      switch (direction) {
        case "left":
          return cell.date > start ? { resourceId: cell.resourceId, date: addDays(cell.date, -1) } : null;
        case "right":
          return addDays(cell.date, 1) < endExclusive ? { resourceId: cell.resourceId, date: addDays(cell.date, 1) } : null;
        case "up":
          return row > 0 ? { resourceId: resources[row - 1].id, date: cell.date } : null;
        case "down":
          return row < resources.length - 1 ? { resourceId: resources[row + 1].id, date: cell.date } : null;
        case "rowStart":
          return { resourceId: cell.resourceId, date: start };
        case "rowEnd":
          return { resourceId: cell.resourceId, date: addDays(endExclusive, -1) };
      }
    },
    [resources, start, endExclusive],
  );

  const initialFocus = useMemo((): CalendarCell | undefined => {
    for (const r of resources) for (const date of dates) if (isSelectable({ resourceId: r.id, date })) return { resourceId: r.id, date };
    return resources[0] ? { resourceId: resources[0].id, date: start } : undefined;
  }, [resources, dates, isSelectable, start]);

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

  const focusInWindow = sel.focusCell && resources.some((r) => r.id === sel.focusCell?.resourceId) && sel.focusCell.date >= start && sel.focusCell.date < endExclusive;
  const tabCell = focusInWindow ? sel.focusCell : (initialFocus ?? null);

  if (state === "loading") {
    return (
      <div role="group" aria-label={label} aria-busy="true" className={[frame, heightClass[maxHeight]].join(" ")}>
        <p className="sr-only">Loading calendar</p>
        <div aria-hidden="true" className="flex w-max min-w-full flex-col">
          <div className="flex">
            <div className={[labelCell, "h-16 border-b border-neutral-150 p-3"].join(" ")} />
            <div className={["flex shrink-0", nightAreaWidth[nights]].join(" ")}>
              {dates.map((date) => (
                <div key={date} className={[NIGHT_W, "flex h-16 shrink-0 items-center justify-center border-b border-l border-neutral-150 px-3"].join(" ")}>
                  <Skeleton width="full" height={4} />
                </div>
              ))}
            </div>
          </div>
          {skeletonRows.map((row) => (
            <div key={row} className="flex">
              <div className={[labelCell, "flex items-center gap-3 border-b border-neutral-150 p-3"].join(" ")}>
                <Skeleton shape="block" height={12} width="1/4" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton width="3/4" height={4} />
                  <Skeleton width="1/2" height={4} />
                </div>
              </div>
              <div className={["flex shrink-0", nightAreaWidth[nights]].join(" ")}>
                {dates.map((date) => (
                  <div key={date} className={[NIGHT_W, "h-28 shrink-0 border-b border-l border-neutral-150 p-3"].join(" ")}>
                    <Skeleton width="3/4" height={4} />
                  </div>
                ))}
              </div>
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

  if (state === "empty" || resources.length === 0) {
    return (
      <div role="group" aria-label={label}>
        <EmptyState title={empty.title} body={empty.body} action={empty.action} />
      </div>
    );
  }

  const layerBox = ["pointer-events-none absolute right-0 grid", nightAreaWidth[nights], gridCols[nights as CalendarNights]].join(" ");
  const barLayer = [layerBox, "top-8 bottom-1 auto-rows-min content-start gap-y-px"].join(" ");
  const markerLayer = [layerBox, "inset-y-0 grid-rows-1"].join(" ");

  return (
    <div
      ref={scrollRef}
      onScroll={(event) => {
        savedLeft.current = event.currentTarget.scrollLeft;
      }}
      className={[frame, heightClass[maxHeight]].join(" ")}
    >
      <div role="grid" aria-label={label} aria-rowcount={resources.length + 1} aria-colcount={nights + 1} className="flex w-max min-w-full flex-col">
        <div role="row" className="sticky top-0 z-20 flex bg-paper">
          <div role="columnheader" className={[labelCell, "sticky left-0 z-30 flex h-16 items-center border-b border-neutral-150 bg-paper p-3 text-control font-medium text-neutral-600"].join(" ")}>
            Listing
          </div>
          <div role="presentation" className={["flex shrink-0", nightAreaWidth[nights]].join(" ")}>
            {dates.map((date) => {
              const { d } = parseIso(date);
              const isToday = date === today;
              const showMonth = d === 1 || date === start;
              return (
                <div
                  key={date}
                  role="columnheader"
                  aria-current={isToday ? "date" : undefined}
                  className={[NIGHT_W, "flex h-16 shrink-0 flex-col items-center justify-center gap-1 border-b border-l border-neutral-150", weekday(date) === 0 ? "snap-start" : ""].join(" ")}
                >
                  <span className="sr-only">{formatDateLong(date)}</span>
                  <span aria-hidden="true" className="text-control-sm text-neutral-600">
                    {showMonth ? `${weekdays[weekday(date)].short} ${formatMonthShort(date)}` : weekdays[weekday(date)].short}
                  </span>
                  <span aria-hidden="true" className={isToday ? todayChip : "flex size-6 items-center justify-center text-control font-semibold tabular-nums text-neutral-900"}>
                    {d}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        {resources.map((resource) => {
          const segments = buildSegments(bars, resource.id, start, endExclusive, start);
          const { shown, chips } = layoutSegments(segments, start);
          const rowHeight = timelineRowHeight[laneCount(shown, chips)];
          const resourceMarkers = markers.filter((m) => m.resourceId === resource.id);
          return (
            <div key={resource.id} role="presentation" className="relative flex">
              <div role="row" className="flex">
                <div role="rowheader" className={[labelCell, "sticky left-0 z-10 flex items-center gap-3 border-b border-neutral-150 bg-paper p-3"].join(" ")}>
                  {resource.photo ? <Image src={resource.photo.src} alt="" width={48} height={48} sizes="48px" className="size-12 shrink-0 rounded-control object-cover" /> : null}
                  <div className="flex min-w-0 flex-col">
                    {resource.href ? (
                      <Link href={resource.href} className="truncate text-control font-semibold text-neutral-900 hover:underline">
                        {resource.title}
                      </Link>
                    ) : (
                      <span className="truncate text-control font-semibold text-neutral-900">{resource.title}</span>
                    )}
                    {resource.subtitle ? <span className="truncate text-control-sm text-neutral-600">{resource.subtitle}</span> : null}
                  </div>
                </div>
                <div role="presentation" className={["flex shrink-0", nightAreaWidth[nights]].join(" ")}>
                  {dates.map((date) => {
                    const cell = { resourceId: resource.id, date };
                    const night = getNight(resource.id, date);
                    const selected = sel.isSelected(cell);
                    const isToday = date === today;
                    const selectable = isSelectable(cell);
                    const price = night.price !== undefined ? formatMoney(night.price) : "no price";
                    const ground = selected ? (sel.dragging ? cellDragging : cellSelected) : cellGround[night.state];
                    const hover = selectable && !selected ? "hover:bg-azure-100" : "";
                    const cursor = selectable ? "cursor-pointer" : "";
                    const popover = renderNightPrice?.(night);
                    const isTab = tabCell && tabCell.resourceId === resource.id && tabCell.date === date;
                    return (
                      <div
                        key={date}
                        {...sel.cellProps(cell)}
                        tabIndex={isTab ? 0 : -1}
                        data-cal-cell={`${resource.id}|${date}`}
                        aria-label={`${formatDateLong(date)}, ${price}, ${night.label ?? calendarStateWord[night.state]}`}
                        className={[NIGHT_W, rowHeight, cellFocus, "flex shrink-0 select-none flex-col items-start border-b border-l border-neutral-150 px-2 pt-2 text-control tabular-nums transition-colors duration-150 ease-arc", ground, hover, cursor, renderNightPrice ? "relative" : ""].filter(Boolean).join(" ")}
                      >
                        {renderCell ? (
                          renderCell(night, { selected, today: isToday })
                        ) : night.price !== undefined ? (
                          <span className={["text-control font-semibold tabular-nums", night.state === "past" ? "text-neutral-500" : "text-neutral-900"].join(" ")}>{formatMoney(night.price)}</span>
                        ) : null}
                        {popover ? <NightPricePopover>{popover}</NightPricePopover> : null}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className={barLayer}>
                <Bars segments={shown} />
                {chips.length ? <OverflowChips chips={chips} resourceId={resource.id} onOverflow={onOverflow} /> : null}
              </div>
              {resourceMarkers.length ? (
                <div className={markerLayer}>
                  <Markers markers={resourceMarkers} gridStart={start} columns={nights} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
