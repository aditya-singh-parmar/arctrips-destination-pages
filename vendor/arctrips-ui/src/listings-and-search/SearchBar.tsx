"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useCallback, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "../buttons-and-links";
import { BottomSheet } from "../overlays";
import { formatDate, formatDateRange } from "../lib/format";
import DateRangePicker from "./DateRangePicker";
import GuestCounter from "./GuestCounter";
import { guestSummary, type GuestValue } from "./guestSummary";
import PlaceCombobox from "./PlaceCombobox";
import type { TriggerProps } from "./PillTrigger";
import { useDismissablePanel } from "./useDismissablePanel";

export type SearchValue = {
  place: string | null;
  start: string | null;
  end: string | null;
  guests: GuestValue;
};

export const emptySearch: SearchValue = { place: null, start: null, end: null, guests: { adults: 0, children: 0, infants: 0 } };

type Segment = "where" | "when" | "who" | "extra";

/** One more segment for a vertical: Length for tours, Property type for stays. The caller owns its value. */
export type SearchExtra = { label: string; value: string; panel: ReactNode };

export type SearchBarProps = {
  places: string[];
  value: SearchValue;
  onChange: (value: SearchValue) => void;
  onSubmit: (value: SearchValue) => void;
  maxGuests?: number;
  unavailable?: string[];
  /** The first date a guest can pick, as an ISO date. */
  minDate: string;
  /** The month the calendar opens on, as an ISO date. Defaults to the start date, then minDate. */
  initialMonth?: string;
  /** Search button loading. */
  loading?: boolean;
  /** Start with one segment open. For docs and tests. */
  defaultSegment?: Segment;
  /** Draw the open segment panel in flow under the bar instead of floating over the page. For docs and tests. */
  panelInFlow?: boolean;
  /** One more segment, drawn last unless order says otherwise. */
  extra?: SearchExtra;
  /** The segments and their order. Where, When and Who by default. Add "extra" to place the extra segment. */
  order?: Segment[];
};

function whenText(value: SearchValue): string {
  if (value.start && value.end) return formatDateRange(value.start, value.end);
  if (value.start) return formatDate(value.start);
  return "Add dates";
}

function whoText(value: SearchValue): string {
  const g = value.guests;
  return g.adults + g.children + g.infants + (g.pets ?? 0) > 0 ? guestSummary(g) : "Add guests";
}

type SegmentTrigger = Partial<TriggerProps> & { "aria-haspopup"?: "dialog" };

type SegmentButtonProps = { trigger: SegmentTrigger; name: string; text: string; filled: boolean };

function SegmentButton({ trigger, name, text, filled }: SegmentButtonProps) {
  return (
    <button
      type="button"
      className="flex min-h-16 w-full min-w-0 flex-col items-start justify-center rounded-full px-4 py-3 text-left transition-colors duration-150 ease-arc hover:bg-neutral-50 focus-visible:bg-neutral-50 active:bg-azure-200 aria-expanded:bg-azure-100 lg:px-6"
      {...trigger}
    >
      <span className="max-w-full truncate text-control font-medium text-neutral-900">{name}</span>
      <span className={["max-w-full truncate text-control font-normal", filled ? "text-neutral-900" : "text-neutral-600"].join(" ")}>{text}</span>
    </button>
  );
}

/** Where each floating panel hangs from the bar. Every panel is capped at the width of the bar, so it never passes the viewport. */
const panelPlace: Record<Segment, string> = {
  where: "left-0 min-w-sidebar",
  when: "left-1/2 -translate-x-1/2",
  who: "right-0 min-w-sidebar",
  extra: "right-0 min-w-sidebar",
};

const defaultOrder: Segment[] = ["where", "when", "who"];
const submitBase = "inline-flex items-center justify-center rounded-full bg-azure-deep text-paper transition-colors duration-150 ease-arc select-none hover:bg-azure-600 active:bg-azure-700";

/**
 * The main search: where, when and who, then Search. One pill from lg (1024px),
 * a stacked panel of 64px rows below it. The open segment is one panel: it
 * hangs from the pill, capped at the pill's width, or opens in flow under its
 * row on a phone.
 */
export default function SearchBar({
  places,
  value,
  onChange,
  onSubmit,
  maxGuests,
  unavailable,
  minDate,
  initialMonth,
  loading = false,
  defaultSegment,
  panelInFlow = false,
  extra,
  order = defaultOrder,
}: SearchBarProps) {
  const flowId = useId();
  const barRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [segment, setSegment] = useState<Segment | null>(defaultSegment ?? null);
  const [sheet, setSheet] = useState<Segment | null>(null);

  const closePanel = useCallback(() => setSegment(null), []);
  const findTrigger = useCallback(() => barRef.current?.querySelector<HTMLElement>('button[aria-expanded="true"]') ?? null, []);
  useDismissablePanel({ open: segment !== null && !panelInFlow, onClose: closePanel, wrapper: barRef, panel: panelRef, trigger: findTrigger });

  const toggleSegment = (name: Segment) => setSegment(segment === name ? null : name);
  const setDates = (d: { start: string | null; end: string | null }) => onChange({ ...value, start: d.start, end: d.end });

  const panels: Record<Segment, ReactNode> = {
    where: (
      <PlaceCombobox
        places={places}
        value={value.place}
        onSelect={(place) => {
          onChange({ ...value, place });
          setSegment(null);
        }}
      />
    ),
    when: (
      <DateRangePicker
        mode="range"
        panelOnly
        value={{ start: value.start, end: value.end }}
        onChange={setDates}
        unavailable={unavailable}
        minDate={minDate}
        initialMonth={initialMonth}
        onDone={() => setSegment(null)}
      />
    ),
    who: <GuestCounter value={value.guests} onChange={(guests) => onChange({ ...value, guests })} max={maxGuests} minAdults={0} />,
    extra: extra?.panel ?? null,
  };

  // In the phone sheet Next finishes the step, so the calendar drops its own Done.
  const sheetPanels: Record<Segment, ReactNode> = {
    ...panels,
    when: (
      <DateRangePicker
        mode="range"
        panelOnly
        value={{ start: value.start, end: value.end }}
        onChange={setDates}
        unavailable={unavailable}
        minDate={minDate}
        initialMonth={initialMonth}
        showDone={false}
      />
    ),
  };

  const all: Record<Segment, { label: string; text: string; filled: boolean }> = {
    where: { label: "Where", text: value.place ?? "Anywhere", filled: value.place !== null },
    when: { label: "When", text: whenText(value), filled: value.start !== null },
    who: { label: "Who", text: whoText(value), filled: whoText(value) !== "Add guests" },
    extra: { label: extra?.label ?? "", text: extra?.value ?? "", filled: Boolean(extra?.value) },
  };
  const segments = order.filter((name) => name !== "extra" || extra).map((name) => ({ name, ...all[name] }));
  if (extra && !order.includes("extra")) segments.push({ name: "extra", ...all.extra });

  const triggerFor = (name: Segment, id: string): SegmentTrigger => {
    const open = segment === name;
    return { "aria-expanded": open, "aria-haspopup": "dialog", "aria-controls": open ? id : undefined, onClick: () => toggleSegment(name) };
  };

  const sheetIndex = sheet ? segments.findIndex((seg) => seg.name === sheet) : -1;
  const nextSheet: Segment | null = sheetIndex >= 0 && sheetIndex < segments.length - 1 ? (segments[sheetIndex + 1]?.name ?? null) : null;
  const sheetTitle: Record<Segment, string> = { where: "Where to?", when: "When?", who: "Who is coming?", extra: extra?.label ?? "" };
  const openLabel = segments.find((seg) => seg.name === segment)?.label;

  return (
    <div ref={barRef} className="relative">
      {/* From lg: one pill, the segments, then a round Search. */}
      <div className="hidden lg:block">
        <div className="flex items-center rounded-full border border-neutral-150 bg-paper p-2 shadow-raise">
          <div className="flex min-w-0 flex-1 items-center">
            {segments.map((seg, i) => (
              <div
                key={seg.name}
                className={[
                  "relative min-w-0 flex-1",
                  i < segments.length - 1 ? "after:absolute after:inset-y-4 after:right-0 after:w-px after:bg-neutral-150" : "",
                ].join(" ")}
              >
                <SegmentButton trigger={triggerFor(seg.name, flowId)} name={seg.label} text={seg.text} filled={seg.filled} />
              </div>
            ))}
          </div>
          <button
            type="button"
            aria-label="Search"
            aria-busy={loading || undefined}
            disabled={loading}
            onClick={() => onSubmit(value)}
            className={`${submitBase} ml-2 size-12 shrink-0`}
          >
            {loading ? <LoaderCircle size={20} strokeWidth={2} aria-hidden="true" className="motion-safe:animate-spin" /> : <Search size={20} strokeWidth={2} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Below lg: the segments as rows, each opening a short sheet for just that part (owner ruling, PR #4), then Search. */}
      <div className="lg:hidden">
        <div className="flex flex-col rounded-card border border-neutral-150 bg-paper p-2 shadow-raise">
          {segments.map((seg, i) => (
            <div key={seg.name} className={i > 0 ? "border-t border-neutral-150" : ""}>
              <SegmentButton
                trigger={{ "aria-haspopup": "dialog", "aria-expanded": sheet === seg.name, onClick: () => setSheet(seg.name) }}
                name={seg.label}
                text={seg.text}
                filled={seg.filled}
              />
            </div>
          ))}
          <button
            type="button"
            aria-busy={loading || undefined}
            disabled={loading}
            onClick={() => onSubmit(value)}
            className={`${submitBase} mt-2 h-12 w-full gap-2 text-body font-medium`}
          >
            {loading ? <LoaderCircle size={20} strokeWidth={2} aria-hidden="true" className="motion-safe:animate-spin" /> : <Search size={20} strokeWidth={2} aria-hidden="true" />}
            Search
          </button>
        </div>
        <BottomSheet
          open={sheet !== null}
          onClose={() => setSheet(null)}
          title={sheet ? sheetTitle[sheet] : "Search"}
          footer={
            nextSheet === null ? (
              <Button
                fullWidth
                iconStart={Search}
                loading={loading}
                onClick={() => {
                  setSheet(null);
                  onSubmit(value);
                }}
              >
                Search
              </Button>
            ) : (
              <Button fullWidth onClick={() => setSheet(nextSheet)}>
                Next
              </Button>
            )
          }
        >
          {sheet ? sheetPanels[sheet] : null}
        </BottomSheet>
      </div>

      {/* The open segment from lg. Drawn only while open. In flow for docs and tests, so it never covers what follows. */}
      {segment ? (
        <div
          ref={panelRef}
          id={flowId}
          role="dialog"
          aria-label={openLabel}
          tabIndex={-1}
          className={
            panelInFlow
              ? ["mt-2 rounded-control bg-paper p-2 shadow-raise ring-1 ring-neutral-900/10 max-lg:hidden", segment === "when" ? "w-full max-w-lede" : "w-fit max-w-full min-w-sidebar"].join(" ")
              : ["absolute top-full z-50 mt-2 w-max max-w-full rounded-control bg-paper p-2 shadow-lift ring-1 ring-neutral-900/10 max-lg:hidden", panelPlace[segment]].join(" ")
          }
        >
          {panels[segment]}
        </div>
      ) : null}
    </div>
  );
}
