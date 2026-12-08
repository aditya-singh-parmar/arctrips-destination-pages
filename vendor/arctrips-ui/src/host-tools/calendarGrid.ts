/**
 * Literal class tables for calendar placement. Tailwind only sees complete
 * class names written in source, so every class below is written out in full.
 * Internal to this category.
 */

/** How many night columns a window draws. */
export type CalendarNights = 7 | 14 | 28;

export const gridCols: Record<CalendarNights, string> = { 7: "grid-cols-7", 14: "grid-cols-14", 28: "grid-cols-28" };

/** Width of the night area: 64px per night. */
export const nightAreaWidth: Record<CalendarNights, string> = { 7: "w-112", 14: "w-224", 28: "w-448" };

/** One timeline night cell, 64px wide. */
export const NIGHT_W = "w-16";

export const colStart: Record<number, string> = { 1: "col-start-1", 2: "col-start-2", 3: "col-start-3", 4: "col-start-4", 5: "col-start-5", 6: "col-start-6", 7: "col-start-7", 8: "col-start-8", 9: "col-start-9", 10: "col-start-10", 11: "col-start-11", 12: "col-start-12", 13: "col-start-13", 14: "col-start-14", 15: "col-start-15", 16: "col-start-16", 17: "col-start-17", 18: "col-start-18", 19: "col-start-19", 20: "col-start-20", 21: "col-start-21", 22: "col-start-22", 23: "col-start-23", 24: "col-start-24", 25: "col-start-25", 26: "col-start-26", 27: "col-start-27", 28: "col-start-28", 29: "col-start-29" };
export const colSpan: Record<number, string> = { 1: "col-span-1", 2: "col-span-2", 3: "col-span-3", 4: "col-span-4", 5: "col-span-5", 6: "col-span-6", 7: "col-span-7", 8: "col-span-8", 9: "col-span-9", 10: "col-span-10", 11: "col-span-11", 12: "col-span-12", 13: "col-span-13", 14: "col-span-14", 15: "col-span-15", 16: "col-span-16", 17: "col-span-17", 18: "col-span-18", 19: "col-span-19", 20: "col-span-20", 21: "col-span-21", 22: "col-span-22", 23: "col-span-23", 24: "col-span-24", 25: "col-span-25", 26: "col-span-26", 27: "col-span-27", 28: "col-span-28" };
export const rowStart: Record<1 | 2 | 3, string> = { 1: "row-start-1", 2: "row-start-2", 3: "row-start-3" };
