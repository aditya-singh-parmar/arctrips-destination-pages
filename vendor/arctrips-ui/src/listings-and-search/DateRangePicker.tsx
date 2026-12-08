"use client";

import { CalendarDays } from "lucide-react";
import { useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../buttons-and-links";
import { FormField } from "../forms";
import { AvailabilityCalendar } from "../booking-and-checkout";
import { formatCount, formatDate, formatDateRange, nightsBetween } from "../lib/format";
import { useDismissablePanel } from "./useDismissablePanel";

export type DateRangeValue = { start: string | null; end: string | null };

export type DateRangePickerProps = {
  mode: "range" | "single";
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  /** ISO dates that cannot be picked. */
  unavailable?: string[];
  minDate: string;
  maxDate?: string;
  minNights?: number;
  /** Render only the calendar and its footer, for SearchBar. */
  panelOnly?: boolean;
  label?: string;
  error?: string;
  disabled?: boolean;
  /** Start with the panel open. For docs and tests. */
  defaultOpen?: boolean;
  /** Called by the Done button. In the field it also closes the panel. */
  onDone?: () => void;
  /** Hide Done when the parent has its own way to finish, as the search sheet does. */
  showDone?: boolean;
  /** Draw the open panel in flow under the field instead of floating over the page. For docs and tests. */
  panelInFlow?: boolean;
  /** ISO date. The month the calendar opens on. Defaults to the month of the start date, then the month of minDate. */
  initialMonth?: string;
  /** field is the bordered form field. pill is the 44px toolbar control that shows the value only. */
  variant?: "field" | "pill";
  /** Single mode, field variant: the small caption above the value. Defaults to "Date". null shows the value line alone, for a field that already has a visible label. */
  caption?: string | null;
};

/** What the pill shows: the value alone, or "Any date". */
function pillText(mode: "range" | "single", value: DateRangeValue): string {
  if (!value.start) return "Any date";
  if (mode === "range" && value.end) return formatDateRange(value.start, value.end);
  return formatDate(value.start);
}

function summary(mode: "range" | "single", value: DateRangeValue): string {
  if (mode === "single") return value.start ? formatDate(value.start) : "Choose your date";
  if (!value.start) return "Choose your check in date";
  if (!value.end) return "Choose your check out date";
  return `${formatDateRange(value.start, value.end)}, ${formatCount(nightsBetween(value.start, value.end), "night", "nights")}`;
}

type PanelProps = Pick<DateRangePickerProps, "mode" | "value" | "unavailable" | "minDate" | "maxDate" | "minNights" | "label" | "initialMonth"> & {
  onChange: (value: DateRangeValue) => void;
  onDone: () => void;
  showDone: boolean;
};

function DatePanel({ mode, value, onChange, unavailable, minDate, maxDate, minNights, label, initialMonth, onDone, showDone }: PanelProps) {
  return (
    <div className="@container flex w-96 max-w-full flex-col gap-4">
      <AvailabilityCalendar
        mode={mode}
        value={value}
        onChange={onChange}
        months={1}
        initialMonth={initialMonth}
        minDate={minDate}
        maxDate={maxDate}
        unavailable={unavailable}
        minNights={minNights}
        label={label}
      />
      <div className="flex flex-col gap-3 border-t border-neutral-150 pt-4">
        {mode === "range" ? (
          <p className="text-control-sm font-semibold text-neutral-900 tabular-nums" aria-live="polite">
            {summary(mode, value)}
          </p>
        ) : (
          <span className="sr-only" aria-live="polite">
            {summary(mode, value)}
          </span>
        )}
        <div className="flex items-center justify-between">
          <div className="-ml-3">
            <Button variant="ghost" size="sm" onClick={() => onChange({ start: null, end: null })}>
              Clear dates
            </Button>
          </div>
          {showDone ? (
            <Button size="sm" onClick={onDone}>
              Done
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/**
 * A date field and calendar for a stay (check in and check out) or one trip
 * date. The open panel is drawn only while it is open, hangs from the start of
 * the field, and moves to hang from the end when it would pass the edge of the
 * viewport, so it never adds width to the page.
 */
export default function DateRangePicker({
  mode,
  value,
  onChange,
  unavailable,
  minDate,
  maxDate,
  minNights,
  panelOnly = false,
  label = "Dates",
  error,
  disabled = false,
  defaultOpen = false,
  onDone,
  showDone = true,
  panelInFlow = false,
  initialMonth,
  variant = "field",
  caption = "Date",
}: DateRangePickerProps) {
  const flowId = useId();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [alignEnd, setAlignEnd] = useState(false);

  const close = useCallback(() => setOpen(false), []);
  const findTrigger = useCallback(() => wrapperRef.current?.querySelector<HTMLElement>("button") ?? null, []);
  useDismissablePanel({ open: open && !panelInFlow, onClose: close, wrapper: wrapperRef, panel: panelRef, trigger: findTrigger });

  // Measure the open panel before it paints. If it would pass the right edge, hang it from the end of the field.
  useLayoutEffect(() => {
    if (!open || panelInFlow || !panelRef.current) return;
    if (panelRef.current.getBoundingClientRect().right > document.documentElement.clientWidth) setAlignEnd(true);
  }, [open, panelInFlow]);

  // An in-flow panel opens under the field: bring it into view so its footer is not left below the fold or under a sticky bar.
  useLayoutEffect(() => {
    if (!open || !panelInFlow) return;
    const el = document.getElementById(flowId);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [open, panelInFlow, flowId]);

  const toggle = () => {
    if (!open) setAlignEnd(false);
    setOpen(!open);
  };

  // A range never runs backwards, and an end never exists without a start.
  const emit = (next: DateRangeValue) => {
    if (mode === "single") return onChange({ start: next.start, end: null });
    if (!next.start) return onChange({ start: null, end: null });
    if (next.end && next.end < next.start) return onChange({ start: next.end, end: null });
    onChange(next);
  };

  const finish = () => {
    setOpen(false);
    onDone?.();
  };

  const panel = (
    <DatePanel
      mode={mode}
      value={value}
      onChange={emit}
      unavailable={unavailable}
      minDate={minDate}
      maxDate={maxDate}
      minNights={minNights}
      label={label}
      initialMonth={initialMonth}
      onDone={finish}
      showDone={showDone}
    />
  );

  if (panelOnly) return panel;

  const singleCaption = mode === "single" ? caption : "Date";
  const halves = mode === "range" ? [{ name: "Check in", iso: value.start }, { name: "Check out", iso: value.end }] : [{ name: singleCaption, iso: value.start }];
  const spoken = halves.map((h) => `${h.name ? `${h.name} ` : ""}${h.iso ? formatDate(h.iso) : "not chosen"}`).join(", ");

  const trigger = (field: { id: string; describedBy?: string; invalid: boolean }, props: Record<string, unknown>) =>
    variant === "pill" ? (
      <button
        type="button"
        id={field.id}
        disabled={disabled}
        aria-describedby={field.describedBy}
        aria-label={`${label}, ${spoken}`}
        className={[
          "inline-flex min-h-tap items-center gap-2 rounded-full border bg-paper px-4 text-control whitespace-nowrap tabular-nums transition-colors duration-150 ease-arc select-none",
          disabled ? "cursor-not-allowed border-neutral-150 bg-neutral-50 text-neutral-400" : "border-neutral-200 text-neutral-900 hover:bg-azure-100 active:bg-azure-200 aria-expanded:bg-azure-100",
        ].join(" ")}
        {...props}
      >
        <CalendarDays size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-neutral-600" />
        {pillText(mode, value)}
      </button>
    ) : (
    <button
      type="button"
      id={field.id}
      disabled={disabled}
      aria-describedby={field.describedBy}
      aria-invalid={field.invalid || undefined}
      aria-label={`${label}, ${spoken}`}
      className={[
        "relative flex h-12 w-full items-center gap-3 rounded-control border bg-paper pr-4 pl-12 text-left leading-tight transition-colors duration-150 ease-arc",
        field.invalid ? "border-error-600" : "border-neutral-200",
        disabled ? "cursor-not-allowed border-neutral-150 bg-neutral-50 text-neutral-400" : "hover:border-neutral-300 aria-expanded:border-azure-600",
      ].join(" ")}
      {...props}
    >
      <CalendarDays size={20} strokeWidth={2} aria-hidden="true" className="pointer-events-none absolute left-4 text-neutral-600" />
      {halves.map((h) => (
        <span key={h.name ?? "value"} className="flex min-w-0 flex-1 flex-col items-start">
          {h.name ? <span className={["max-w-full truncate text-control-sm font-normal", disabled ? "text-neutral-400" : "text-neutral-600"].join(" ")}>{h.name}</span> : null}
          <span className={["max-w-full truncate text-control-sm font-semibold tabular-nums", disabled ? "text-neutral-400" : h.iso ? "text-neutral-900" : "text-neutral-600"].join(" ")}>
            {h.iso ? formatDate(h.iso) : "Add date"}
          </span>
        </span>
      ))}
    </button>
    );

  const body = (field: { id: string; describedBy?: string; invalid: boolean }) =>
        panelInFlow ? (
          <div className="flex flex-col gap-2">
            {trigger(field, { "aria-expanded": open, "aria-controls": flowId, onClick: () => setOpen(!open) })}
            {open ? (
              <div id={flowId} role="dialog" aria-label={label} className="w-full rounded-control bg-paper p-2 shadow-raise ring-1 ring-neutral-900/10">
                {panel}
              </div>
            ) : null}
          </div>
        ) : (
          <div ref={wrapperRef} className={variant === "pill" ? "relative inline-block" : "relative"}>
            {trigger(field, { "aria-expanded": open, "aria-haspopup": "dialog", "aria-controls": open ? flowId : undefined, onClick: toggle })}
            {open ? (
              <div
                ref={panelRef}
                id={flowId}
                role="dialog"
                aria-label={label}
                tabIndex={-1}
                className={[
                  "z-50 mt-2 rounded-control bg-paper p-2 shadow-lift ring-1 ring-neutral-900/10",
                  variant === "pill" ? "absolute top-full w-max" : "w-full md:absolute md:top-full md:w-max md:max-w-full",
                  alignEnd ? (variant === "pill" ? "right-0" : "md:right-0") : variant === "pill" ? "left-0" : "md:left-0",
                ].join(" ")}
              >
                {panel}
              </div>
            ) : null}
          </div>
        );

  // The pill sits in a toolbar and carries its name in aria-label, so it has no visible label.
  if (variant === "pill") return body({ id: `${flowId}-pill`, describedBy: undefined, invalid: false });
  return <FormField label={label} error={error}>{body}</FormField>;
}
