import { swatchBar, swatchOpen, swatchSelected, swatchToday, toneSurface } from "./calendarTones";
import type { CalendarLegendItem, CalendarTone } from "./calendarTypes";

export type CalendarLegendProps = {
  items: CalendarLegendItem[];
  /** The accessible name of the key. Default "Calendar key". */
  label?: string;
};

function swatchClass(kind: CalendarLegendItem["kind"]): string {
  if (kind === "open") return swatchOpen;
  if (kind === "selected") return swatchSelected;
  if (kind === "today") return swatchToday;
  return [swatchBar, toneSurface[kind as CalendarTone]].join(" ");
}

/**
 * The key for the calendar colours: a swatch and a word each. The swatches
 * use the bar and cell classes, so the key cannot drift from the calendar.
 * Never shows a swatch without its word. Server component.
 */
export default function CalendarLegend({ items, label = "Calendar key" }: CalendarLegendProps) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-6 gap-y-2 text-control text-neutral-700">
      {items.map((item) => (
        <li key={item.kind} className="flex items-center gap-2">
          <span aria-hidden="true" className={swatchClass(item.kind)} />
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
