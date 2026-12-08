import { Ban, Clock, House, Link2, LogIn, LogOut, TriangleAlert, type LucideIcon } from "lucide-react";
import type { CalendarAgendaItemKind, CalendarNightState, CalendarRuleTone, CalendarTone } from "./calendarTypes";

/**
 * Every colour in the calendar, as complete class names. Whale reading: a stay
 * is ocean, a hold is warning, a conflict is destructive, a block is muted.
 * Internal to this category.
 */

/** The shape every bar shares. Colour comes from barTone. */
export const barBase =
  "flex min-h-tap min-w-0 items-center gap-1 rounded-control border px-2 text-chip font-chip transition-colors duration-150 ease-arc";

/** Colours at rest. The legend and the swatches use these. */
export const toneSurface: Record<CalendarTone, string> = {
  stay: "border-ocean-700 bg-ocean-600 text-paper",
  request: "border-warning-fill bg-warning-100 text-warning-700",
  synced: "border-neutral-300 bg-neutral-100 text-neutral-900",
  block: "border-dashed border-neutral-300 bg-neutral-50 text-neutral-700",
  conflict: "border-error-600 bg-error-100 text-error-700",
  past: "border-neutral-150 bg-neutral-50 text-neutral-500",
};

/** Resting colours plus the hover step, for anything you can press. */
export const barTone: Record<CalendarTone, string> = {
  stay: `${toneSurface.stay} hover:bg-ocean-700`,
  request: `${toneSurface.request} hover:border-warning-700`,
  synced: `${toneSurface.synced} hover:bg-neutral-200`,
  block: `${toneSurface.block} hover:bg-neutral-100`,
  conflict: `${toneSurface.conflict} hover:bg-error-600 hover:text-paper`,
  past: `${toneSurface.past} hover:bg-neutral-100`,
};

/** Used in cell and tile names so a state is always said in words. */
export const calendarStateWord: Record<CalendarNightState, string> = {
  open: "open",
  booked: "booked",
  request: "request waiting",
  synced: "booked on another site",
  blocked: "blocked",
  past: "past",
};

/** Cell grounds. Booked, request and synced cells stay paper: the bar carries the meaning. */
export const cellGround: Record<CalendarNightState, string> = {
  open: "bg-paper",
  booked: "bg-paper",
  request: "bg-paper",
  synced: "bg-paper",
  blocked: "bg-neutral-50",
  past: "bg-neutral-50 text-neutral-500",
};

export const cellSelected = "bg-azure-100 ring-2 ring-inset ring-azure-600";

/** Focus ring for a night cell: full strength azure, lifted above its neighbours so all four edges show. */
export const cellFocus = "focus-visible:relative focus-visible:z-10 focus-visible:outline-azure-600";

/** Row and cell heights by lane count. A bar is 44px tall, so a row grows with its lanes. */
export const timelineRowHeight: Record<0 | 1 | 2 | 3, string> = { 0: "h-28", 1: "h-28", 2: "h-32", 3: "h-44" };
export const monthRowHeight: Record<0 | 1 | 2 | 3, string> = { 0: "min-h-28 md:min-h-32", 1: "min-h-28 md:min-h-32", 2: "min-h-32 md:min-h-40", 3: "min-h-44 md:min-h-48" };
export const cellDragging = "bg-azure-100";

/** The navy chip that marks today in a header or a cell. */
export const todayChip = "flex size-6 shrink-0 items-center justify-center rounded-full bg-navy text-control font-semibold tabular-nums text-paper";

/** Year shading: one dot per night. */
export const dotTone: Record<CalendarNightState | "conflict", string> = {
  booked: "bg-ocean-600",
  request: "bg-warning-fill",
  synced: "bg-neutral-400",
  blocked: "bg-neutral-200",
  conflict: "bg-error-600",
  open: "bg-ocean-100",
  past: "bg-neutral-100",
};

/** Year days: a numbered cell in the bar colours, so a state reads by shade, border and the legend. */
export const yearDay: Record<CalendarNightState | "conflict", string> = {
  booked: toneSurface.stay,
  request: toneSurface.request,
  synced: toneSurface.synced,
  blocked: toneSurface.block,
  conflict: toneSurface.conflict,
  open: "border-neutral-150 bg-paper text-neutral-900",
  past: toneSurface.past,
};

/** Legend swatches reuse the bar and cell classes so the key cannot drift. */
export const swatchBar = "h-4 w-8 shrink-0 rounded-control border";
export const swatchOpen = "size-4 shrink-0 rounded-control border border-neutral-150 bg-paper";
export const swatchSelected = "size-4 shrink-0 rounded-control border border-azure-600 bg-azure-100 ring-2 ring-inset ring-azure-600";
export const swatchToday = "size-4 shrink-0 rounded-full bg-navy";

export const agendaIcon: Record<CalendarAgendaItemKind, LucideIcon> = {
  stay: House,
  arrival: LogIn,
  departure: LogOut,
  request: Clock,
  synced: Link2,
  block: Ban,
  conflict: TriangleAlert,
};

/** The mark beside a price layer: the rule tone as a tint, with its stronger edge. */
export const ruleToneMark: Record<CalendarRuleTone, string> = {
  "azure-100": "border-azure-500 bg-azure-100",
  "azure-250": "border-azure-600 bg-azure-250",
  "azure-300": "border-azure-700 bg-azure-300",
  "ocean-100": "border-ocean-500 bg-ocean-100",
  "ocean-300": "border-ocean-600 bg-ocean-300",
  "warning-100": "border-warning-fill bg-warning-100",
};
