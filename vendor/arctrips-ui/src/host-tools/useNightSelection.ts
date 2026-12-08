"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { addDays, daysBetween } from "./calendarMath";
import type { CalendarCell, NightRange } from "./calendarTypes";

export type Direction = "left" | "right" | "up" | "down" | "rowStart" | "rowEnd";

export type UseNightSelectionOptions = {
  /** True for open, future nights only. */
  isSelectable: (cell: CalendarCell) => boolean;
  /** The next cell in a direction, or null at an edge. The component supplies it. */
  neighbour: (cell: CalendarCell, direction: Direction) => CalendarCell | null;
  /** Where focus lands first (roving tabindex). Default: the first selectable cell. */
  initialFocus?: CalendarCell;
  value?: NightRange | null;
  onChange?: (range: NightRange | null) => void;
  onCommit?: (range: NightRange) => void;
  /** Enter or Space on a cell that is not selectable. */
  onActivate?: (cell: CalendarCell) => void;
};

export type CellProps = {
  role: "gridcell";
  tabIndex: 0 | -1;
  "aria-selected": boolean;
  "data-selected": boolean | undefined;
  "data-dragging": boolean | undefined;
  onPointerDown: (e: PointerEvent) => void;
  onPointerEnter: (e: PointerEvent) => void;
  onKeyDown: (e: KeyboardEvent) => void;
  onFocus: () => void;
  onClick: (e: MouseEvent) => void;
};

export type UseNightSelectionResult = {
  range: NightRange | null;
  dragging: boolean;
  focusCell: CalendarCell | null;
  isSelected: (cell: CalendarCell) => boolean;
  cellProps: (cell: CalendarCell) => CellProps;
  clear: () => void;
};

type Gesture = { anchor: CalendarCell; head: CalendarCell };

const keyDirection: Record<string, Direction> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  Home: "rowStart",
  End: "rowEnd",
};

function toRange({ anchor, head }: Gesture): NightRange {
  const first = anchor.date <= head.date ? anchor.date : head.date;
  const last = anchor.date <= head.date ? head.date : anchor.date;
  return { resourceId: anchor.resourceId, start: first, end: addDays(last, 1) };
}

function sameRange(a: NightRange | null, b: NightRange | null): boolean {
  if (!a || !b) return a === b;
  return a.resourceId === b.resourceId && a.start === b.start && a.end === b.end;
}

function sameCell(a: CalendarCell | null, b: CalendarCell | null): boolean {
  return Boolean(a && b && a.resourceId === b.resourceId && a.date === b.date);
}

function focusDom(cell: CalendarCell) {
  const value = `${cell.resourceId}|${cell.date}`;
  const escaped = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(value) : value;
  document.querySelector<HTMLElement>(`[data-cal-cell="${escaped}"]`)?.focus();
}

/**
 * Drag, click, Shift and keyboard selection of a run of nights on one
 * resource, for ResourceTimeline and MonthGrid. The range only ever covers
 * contiguous selectable nights: a drag stops at the last open night before a
 * booked one. Controlled with `value` and `onChange`, or uncontrolled.
 */
export function useNightSelection(options: UseNightSelectionOptions): UseNightSelectionResult {
  const { isSelectable, neighbour, initialFocus, value, onChange, onCommit, onActivate } = options;
  const [gesture, setGesture] = useState<Gesture | null>(null);
  const [dragging, setDragging] = useState(false);
  const [focusCell, setFocusCell] = useState<CalendarCell | null>(null);

  const latest = useRef({ gesture, dragging, onCommit, onChange });
  useEffect(() => {
    latest.current = { gesture, dragging, onCommit, onChange };
  });
  /** Set by a pointer down on a selectable night so the click that follows does not run twice. */
  const pointerHandled = useRef(false);

  const gestureRange = gesture ? toRange(gesture) : null;
  const range = value !== undefined && !dragging ? value : gestureRange;
  /** The gesture only counts while it still describes the current range. */
  const liveGesture = gesture && sameRange(toRange(gesture), range) ? gesture : null;

  const anchorCell = useCallback((): CalendarCell | null => {
    if (liveGesture) return liveGesture.anchor;
    return range ? { resourceId: range.resourceId, date: range.start } : null;
  }, [liveGesture, range]);

  const isSelected = useCallback(
    (cell: CalendarCell) => Boolean(range && cell.resourceId === range.resourceId && cell.date >= range.start && cell.date < range.end),
    [range],
  );

  /** Steps from the anchor toward the target and stops at the last selectable night. Never skips. */
  const clampHead = useCallback(
    (anchor: CalendarCell, target: CalendarCell): CalendarCell | null => {
      if (anchor.resourceId !== target.resourceId || !isSelectable(anchor)) return null;
      const dir = target.date >= anchor.date ? 1 : -1;
      const steps = Math.abs(daysBetween(anchor.date, target.date));
      let head = anchor;
      for (let i = 1; i <= steps; i++) {
        const next = { resourceId: anchor.resourceId, date: addDays(anchor.date, dir * i) };
        if (!isSelectable(next)) break;
        head = next;
      }
      return head;
    },
    [isSelectable],
  );

  const setGestureAndNotify = useCallback(
    (next: Gesture | null) => {
      setGesture(next);
      onChange?.(next ? toRange(next) : null);
    },
    [onChange],
  );

  const clear = useCallback(() => {
    setGesture(null);
    setDragging(false);
    onChange?.(null);
  }, [onChange]);

  /** Pointer up anywhere ends the drag and commits what it covered. */
  useEffect(() => {
    if (!dragging) return;
    const up = () => {
      const { gesture: g, onCommit: commit } = latest.current;
      setDragging(false);
      if (g) commit?.(toRange(g));
      /* The click that follows a pointer up has been absorbed by now. */
      setTimeout(() => {
        pointerHandled.current = false;
      }, 0);
    };
    const cancel = () => setDragging(false);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [dragging]);

  const commitCell = useCallback(
    (cell: CalendarCell) => {
      const covered = range && isSelected(cell) ? range : null;
      if (covered) {
        onCommit?.(covered);
        return;
      }
      const next = { anchor: cell, head: cell };
      setGestureAndNotify(next);
      onCommit?.(toRange(next));
    },
    [range, isSelected, onCommit, setGestureAndNotify],
  );

  const extendTo = useCallback(
    (anchor: CalendarCell, target: CalendarCell): Gesture | null => {
      const head = clampHead(anchor, target);
      return head ? { anchor, head } : null;
    },
    [clampHead],
  );

  const cellProps = useCallback(
    (cell: CalendarCell): CellProps => {
      const selected = isSelected(cell);
      const tabCell = focusCell ?? initialFocus ?? null;
      return {
        role: "gridcell",
        tabIndex: sameCell(tabCell, cell) ? 0 : -1,
        "aria-selected": selected,
        "data-selected": selected ? true : undefined,
        "data-dragging": selected && dragging ? true : undefined,
        onFocus: () => setFocusCell(cell),
        onPointerDown: (e) => {
          if (e.button !== 0 || !isSelectable(cell)) return;
          pointerHandled.current = true;
          setFocusCell(cell);
          const anchor = anchorCell();
          if (e.shiftKey && anchor) {
            const next = extendTo(anchor, cell);
            if (next) {
              setGestureAndNotify(next);
              onCommit?.(toRange(next));
            }
            return;
          }
          const next = { anchor: cell, head: cell };
          setGestureAndNotify(next);
          setDragging(true);
        },
        onPointerEnter: () => {
          const { dragging: active, gesture: g } = latest.current;
          if (!active || !g) return;
          const head = clampHead(g.anchor, cell);
          if (!head || sameCell(head, g.head)) return;
          setGestureAndNotify({ anchor: g.anchor, head });
        },
        onClick: () => {
          if (pointerHandled.current) {
            pointerHandled.current = false;
            return;
          }
          /* No pointer events came first: an assistive technology activated the cell. */
          if (isSelectable(cell)) commitCell(cell);
          else onActivate?.(cell);
        },
        onKeyDown: (e) => {
          const direction = keyDirection[e.key];
          if (direction) {
            e.preventDefault();
            if (e.shiftKey && (direction === "left" || direction === "right" || direction === "up" || direction === "down")) {
              const anchor = anchorCell() ?? (isSelectable(cell) ? cell : null);
              const from = liveGesture ? liveGesture.head : cell;
              const target = neighbour(from, direction);
              if (!anchor || !target) return;
              const next = extendTo(anchor, target);
              if (!next) return;
              setGestureAndNotify(next);
              setFocusCell(next.head);
              focusDom(next.head);
              return;
            }
            const target = neighbour(cell, direction);
            if (!target) return;
            setFocusCell(target);
            focusDom(target);
            return;
          }
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (isSelectable(cell)) commitCell(cell);
            else onActivate?.(cell);
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            clear();
          }
        },
      };
    },
    [anchorCell, clampHead, clear, commitCell, dragging, extendTo, focusCell, initialFocus, isSelectable, isSelected, liveGesture, neighbour, onActivate, onCommit, setGestureAndNotify],
  );

  return { range, dragging, focusCell, isSelected, cellProps, clear };
}
