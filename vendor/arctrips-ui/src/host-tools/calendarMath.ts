/**
 * ISO date arithmetic for the calendar components. Dates are "YYYY-MM-DD"
 * strings and are compared as strings. Internal to this category: copied from
 * booking-and-checkout so the two categories never import each other.
 */

type Ymd = { y: number; m: number; d: number };

export function parseIso(iso: string): Ymd {
  return { y: Number(iso.slice(0, 4)), m: Number(iso.slice(5, 7)), d: Number(iso.slice(8, 10)) };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function toIso(y: number, m: number, d: number): string {
  return `${y}-${pad(m)}-${pad(d)}`;
}

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function addDays(iso: string, n: number): string {
  const { y, m, d } = parseIso(iso);
  const next = new Date(Date.UTC(y, m - 1, d + n));
  return toIso(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
}

/** Moves by whole months and keeps the day, clamped to the length of the target month. */
export function addMonths(iso: string, n: number): string {
  const { y, m, d } = parseIso(iso);
  const index = y * 12 + (m - 1) + n;
  const ty = Math.floor(index / 12);
  const tm = (index % 12) + 1;
  return toIso(ty, tm, Math.min(d, daysInMonth(ty, tm)));
}

export function startOfMonth(iso: string): string {
  const { y, m } = parseIso(iso);
  return toIso(y, m, 1);
}

export function endOfMonth(iso: string): string {
  const { y, m } = parseIso(iso);
  return toIso(y, m, daysInMonth(y, m));
}

/** 0 is Sunday. */
export function weekday(iso: string): number {
  const { y, m, d } = parseIso(iso);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Whole days from a to b. Negative when b is earlier. */
export function daysBetween(a: string, b: string): number {
  const pa = parseIso(a);
  const pb = parseIso(b);
  return Math.round((Date.UTC(pb.y, pb.m - 1, pb.d) - Date.UTC(pa.y, pa.m - 1, pa.d)) / 86_400_000);
}

export function minIso(a: string, b: string): string {
  return a < b ? a : b;
}

export function maxIso(a: string, b: string): string {
  return a > b ? a : b;
}

/** `count` consecutive ISO dates starting at `start`. */
export function eachDay(start: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(start, i));
}

/** Weekday names come from this constant, never from a formatter. The week starts on Sunday. */
export const weekdays = [
  { short: "Su", letter: "S", long: "Sunday" },
  { short: "Mo", letter: "M", long: "Monday" },
  { short: "Tu", letter: "T", long: "Tuesday" },
  { short: "We", letter: "W", long: "Wednesday" },
  { short: "Th", letter: "T", long: "Thursday" },
  { short: "Fr", letter: "F", long: "Friday" },
  { short: "Sa", letter: "S", long: "Saturday" },
] as const;

export const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
