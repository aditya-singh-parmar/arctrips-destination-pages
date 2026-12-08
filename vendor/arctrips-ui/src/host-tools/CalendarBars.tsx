import { ChevronLeft, ChevronRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "../buttons-and-links";
import { formatDateLong, formatDateRange } from "../lib/format";
import { addDays, daysBetween, maxIso, minIso } from "./calendarMath";
import { colSpan, colStart, rowStart } from "./calendarGrid";
import { barBase, barTone } from "./calendarTones";
import { CALENDAR_MAX_LANES, type CalendarBar, type CalendarMarker, type CalendarOverflow } from "./calendarTypes";

/**
 * The bar, marker and overflow layers shared by ResourceTimeline and MonthGrid.
 * Internal to this category. Parents place each layer with their own wrapper.
 */

export type BarSegment = {
  bar: CalendarBar;
  /** 1 based column inside the layer. */
  col: number;
  span: number;
  lane: number;
  cutBefore: boolean;
  cutAfter: boolean;
  /** Only the first segment of a bar is a tab stop. */
  focusable: boolean;
};

export type OverflowChip = { col: number; date: string; bars: CalendarBar[] };

/**
 * Clips the bars of one resource to a window and places them on a grid whose
 * first column is `gridStart`. `end` of the window is exclusive.
 */
export function buildSegments(bars: CalendarBar[], resourceId: string, windowStart: string, windowEnd: string, gridStart: string): BarSegment[] {
  const out: BarSegment[] = [];
  for (const bar of bars) {
    if (bar.resourceId !== resourceId) continue;
    const s = maxIso(bar.start, windowStart);
    const e = minIso(bar.end, windowEnd);
    if (s >= e) continue;
    out.push({
      bar,
      col: daysBetween(gridStart, s) + 1,
      span: daysBetween(s, e),
      lane: 0,
      cutBefore: s > bar.start || Boolean(bar.startsBefore),
      cutAfter: e < bar.end || Boolean(bar.endsAfter),
      focusable: true,
    });
  }
  return out;
}

/** Greedy stacking: start order, longer first, lowest free lane. An explicit `bar.lane` is honoured. */
export function assignLanes(segments: BarSegment[]): BarSegment[] {
  const sorted = [...segments].sort((a, b) => a.col - b.col || b.span - a.span || a.bar.id.localeCompare(b.bar.id));
  const taken = new Map<number, Set<number>>();
  const mark = (lane: number, seg: BarSegment) => {
    const cols = taken.get(lane) ?? new Set<number>();
    for (let c = seg.col; c < seg.col + seg.span; c++) cols.add(c);
    taken.set(lane, cols);
  };
  const free = (lane: number, seg: BarSegment) => {
    const cols = taken.get(lane);
    if (!cols) return true;
    for (let c = seg.col; c < seg.col + seg.span; c++) if (cols.has(c)) return false;
    return true;
  };
  for (const seg of sorted) if (seg.bar.lane !== undefined) mark(seg.bar.lane, seg);
  return sorted.map((seg) => {
    if (seg.bar.lane !== undefined) return { ...seg, lane: seg.bar.lane };
    let lane = 0;
    while (!free(lane, seg)) lane += 1;
    mark(lane, seg);
    return { ...seg, lane };
  });
}

/**
 * Splits placed bars into the ones drawn and an overflow chip per hidden bar start.
 * With more bars than CALENDAR_MAX_LANES the last lane is given to the chips, so a
 * chip never covers a bar.
 */
export function layoutSegments(segments: BarSegment[], gridStart: string): { shown: BarSegment[]; chips: OverflowChip[] } {
  const placed = assignLanes(segments);
  const overflowing = placed.some((s) => s.lane >= CALENDAR_MAX_LANES);
  const visibleLanes = overflowing ? CALENDAR_MAX_LANES - 1 : CALENDAR_MAX_LANES;
  const shown = placed.filter((s) => s.lane < visibleLanes);
  const hidden = placed.filter((s) => s.lane >= visibleLanes);
  const starts = [...new Set(hidden.map((s) => s.col))].sort((a, b) => a - b);
  const chips = starts.map((col) => ({
    col,
    date: addDays(gridStart, col - 1),
    bars: hidden.filter((h) => h.col <= col && col < h.col + h.span).map((h) => h.bar),
  }));
  return { shown, chips };
}

/** How many lanes a row needs: the drawn lanes, or all three when a chip takes the last one. */
export function laneCount(shown: BarSegment[], chips: OverflowChip[]): 0 | 1 | 2 | 3 {
  if (chips.length) return 3;
  return Math.min(CALENDAR_MAX_LANES, shown.reduce((n, s) => Math.max(n, s.lane + 1), 0)) as 0 | 1 | 2 | 3;
}

function barName(bar: CalendarBar): string {
  return bar.ariaLabel ?? `${bar.label}, ${formatDateRange(bar.start, bar.end)}`;
}

const barInteractive = "pointer-events-auto cursor-pointer";

/** The drawn bars. Each is a native button or link. Sublabels show when a bar spans three nights or more. */
export function Bars({ segments }: { segments: BarSegment[] }) {
  return (
    <>
      {segments.map(({ bar, col, span, lane, cutBefore, cutAfter, focusable }) => {
        const Icon = bar.icon;
        const place = [colStart[col], colSpan[span], rowStart[(lane + 1) as 1 | 2 | 3]].join(" ");
        const shape = [cutBefore ? "rounded-l-none" : "", cutAfter ? "rounded-r-none" : ""].filter(Boolean).join(" ");
        const interactive = Boolean(bar.href || bar.onClick);
        const className = [barBase, barTone[bar.tone], place, shape, interactive ? barInteractive : "pointer-events-auto"].filter(Boolean).join(" ");
        const inner = (
          <>
            {cutBefore ? <ChevronLeft size={12} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
            {Icon ? <Icon size={12} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
            <span className="truncate">{bar.label}</span>
            {bar.sublabel && span >= 3 ? <span className="truncate font-normal">{bar.sublabel}</span> : null}
            {cutAfter ? <ChevronRight size={12} strokeWidth={2} aria-hidden="true" className="ml-auto shrink-0" /> : null}
          </>
        );
        const tabIndex = focusable ? 0 : -1;
        const hidden = focusable ? undefined : true;
        if (bar.href) {
          return (
            <Link key={`${bar.id}-${col}`} href={bar.href} aria-label={barName(bar)} tabIndex={tabIndex} aria-hidden={hidden} className={className}>
              {inner}
            </Link>
          );
        }
        if (bar.onClick) {
          return (
            <button key={`${bar.id}-${col}`} type="button" aria-label={barName(bar)} tabIndex={tabIndex} aria-hidden={hidden} onClick={() => bar.onClick?.(bar)} className={className}>
              {inner}
            </button>
          );
        }
        return (
          <div key={`${bar.id}-${col}`} role="img" aria-label={barName(bar)} className={className}>
            {inner}
          </div>
        );
      })}
    </>
  );
}

/** "+N more" where bars no longer fit. One chip per hidden bar start, in the third lane. */
export function OverflowChips({ chips, resourceId, onOverflow }: { chips: OverflowChip[]; resourceId: string; onOverflow?: (info: CalendarOverflow) => void }) {
  return (
    <>
      {chips.map((chip) => (
        <div key={chip.col} className={["pointer-events-auto flex items-center", colStart[chip.col], colSpan[1], rowStart[3]].join(" ")}>
          <Button
            variant="ghost"
            size="md"
            ariaLabel={`${chip.bars.length} more on ${formatDateLong(chip.date)}`}
            onClick={() => onOverflow?.({ resourceId, date: chip.date, bars: chip.bars })}
          >
            {`+${chip.bars.length} more`}
          </Button>
        </div>
      ))}
    </>
  );
}

/** A conflict marker: a 20px chip with a 44px hit area, in the top right of its night. */
export function Markers({ markers, gridStart, columns }: { markers: CalendarMarker[]; gridStart: string; columns: number }) {
  return (
    <>
      {markers.map((marker) => {
        const col = daysBetween(gridStart, marker.date) + 1;
        if (col < 1 || col > columns) return null;
        const className = [
          "pointer-events-auto relative flex size-5 items-center justify-center self-start justify-self-end rounded-full bg-error-100 text-error-700 transition-colors duration-150 ease-arc before:absolute before:-inset-3 hover:bg-error-600 hover:text-paper",
          colStart[col],
          colSpan[1],
          rowStart[1],
          "mt-1 mr-1",
        ].join(" ");
        const icon = <TriangleAlert size={16} strokeWidth={2} aria-hidden="true" />;
        if (marker.href) {
          return (
            <Link key={marker.id} href={marker.href} aria-label={marker.label} className={className}>
              {icon}
            </Link>
          );
        }
        return (
          <button key={marker.id} type="button" aria-label={marker.label} onClick={() => marker.onClick?.(marker)} className={className}>
            {icon}
          </button>
        );
      })}
    </>
  );
}
