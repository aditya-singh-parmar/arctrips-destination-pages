import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { Photo } from "../lib/types";

/** Every colour in the calendar is one of these. Colour never carries meaning alone: each has a word. */
export type CalendarTone = "stay" | "request" | "synced" | "block" | "conflict" | "past";

/** What a single night is. `open` is the only state a range can cover. */
export type CalendarNightState = "open" | "booked" | "request" | "synced" | "blocked" | "past";

export type CalendarResource = {
  id: string;
  title: string;
  /** For example "$245 per night". The caller formats it. */
  subtitle?: string;
  photo?: Photo;
  /** Makes the title a link (the listing's own month view). */
  href?: string;
};

export type CalendarNight = {
  resourceId: string;
  /** ISO date of the night. */
  date: string;
  state: CalendarNightState;
  /** Whole CAD dollars. Undefined hides the price (past nights, unknown). */
  price?: number;
  /** One short line under the price in Month cells, for example "min 2". */
  note?: string;
  /** The words for this night in the cell label, for example "booked, Diana Chen". Defaults to the state word. */
  label?: string;
  /** True when a conflict marker sits on this night. Shades the night in Year. */
  conflict?: boolean;
  /** The bar that covers this night, so Enter on the cell activates it. */
  barId?: string;
};

export type CalendarBar = {
  id: string;
  resourceId: string;
  /** First night, inclusive. */
  start: string;
  /** First night after the bar, exclusive. */
  end: string;
  tone: CalendarTone;
  /** Visible text, always present. */
  label: string;
  /** Second line when there is room, for example "3 nights". */
  sublabel?: string;
  icon?: LucideIcon;
  /** The bar starts before the visible window: draw a flat left edge and an arrow. */
  startsBefore?: boolean;
  /** The bar continues after the visible window. */
  endsAfter?: boolean;
  /** Full accessible name, for example "Diana Chen, 9 to 12 Oct, confirmed. Open booking". Defaults to label plus dates. */
  ariaLabel?: string;
  /** Lane 0 is the lowest. Defaults to greedy stacking in start order. Lanes at or above CALENDAR_MAX_LANES collapse into an overflow chip. */
  lane?: number;
  href?: string;
  onClick?: (bar: CalendarBar) => void;
};

export type CalendarMarker = {
  id: string;
  resourceId: string;
  /** The night the marker sits on (first night of the problem). */
  date: string;
  tone: "conflict";
  /** Visible to assistive tech, for example "Double booking, 12 to 14 Oct". */
  label: string;
  href?: string;
  onClick?: (marker: CalendarMarker) => void;
};

/** A run of nights on one resource. `end` is exclusive. */
export type NightRange = { resourceId: string; start: string; end: string };

export type CalendarCell = { resourceId: string; date: string };

export type CalendarEmpty = { title: string; body: string; action?: ReactNode };
export type CalendarError = { title: string; body: string };

export type CalendarOverflow = { resourceId: string; date: string; bars: CalendarBar[] };

/** Shared by Timeline and Month. */
export type CalendarSelectionProps = {
  /** Controlled selection. Omit for uncontrolled. */
  selection?: NightRange | null;
  onSelectionChange?: (range: NightRange | null) => void;
  /** Pointer up after a drag or a click, or Enter. The caller opens its panel. */
  onCommit?: (range: NightRange) => void;
  /** Enter or click on a night that is not selectable and has a `barId`: the caller opens that bar. */
  onNightActivate?: (night: CalendarNight) => void;
  /** Nights before this date are read only. Defaults to `today`. */
  minDate?: string;
  /**
   * The price stack for a night, shown in a NightPricePopover on hover and keyboard focus of its cell.
   * Return a NightPriceStack, or null for a night with nothing to explain. Leave it out for no popover.
   * From 768px up; on a phone open a BottomSheet from onCommit or onNightActivate instead.
   */
  renderNightPrice?: (night: CalendarNight) => ReactNode;
};

export const CALENDAR_MAX_LANES = 3;

export type CalendarAgendaItemKind = "stay" | "arrival" | "departure" | "request" | "synced" | "block" | "conflict";

export type CalendarAgendaItem = {
  id: string;
  kind: CalendarAgendaItemKind;
  tone: CalendarTone;
  /** For example "Diana Chen, arrives" or "Airbnb, Reserved". */
  label: string;
  /** For example "Eagle Nook Cabin, 3 nights". */
  sublabel?: string;
  href?: string;
  onClick?: (item: CalendarAgendaItem) => void;
};

export type CalendarAgendaDay = {
  date: string;
  /** Whole CAD dollars; omit when the list mixes listings. */
  price?: number;
  state: CalendarNightState;
  items: CalendarAgendaItem[];
};

export type CalendarLegendItem = {
  /** A tone, or "open", "today", "selected" for the plain swatches. */
  kind: CalendarTone | "open" | "today" | "selected";
  label: string;
};

/**
 * The six tints a price rule set can take. Each is a token tint with a stronger
 * edge for the mark. Grey is reserved for blocked nights and is not a rule tone.
 */
export const CALENDAR_RULE_TONES = ["azure-100", "azure-250", "azure-300", "ocean-100", "ocean-300", "warning-100"] as const;
export type CalendarRuleTone = (typeof CALENDAR_RULE_TONES)[number];

/** What one price layer does to the night's price. Percent is signed: -15 is a 15 percent discount. */
export type NightPriceEffect =
  | { kind: "fixed"; amount: number }
  | { kind: "percent"; pct: number }
  | { kind: "override"; amount: number }
  | { kind: "none" };

export type NightPriceLayer = {
  id: string;
  /** The rule set's name, for example "Autumn weekends". */
  name: string;
  tone: CalendarRuleTone;
  effect: NightPriceEffect;
  /** A later layer set the price instead: the row is struck through. */
  replaced?: boolean;
};
