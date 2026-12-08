import { timeZone } from "../lib/format";

/**
 * ISO date arithmetic for the calendar and the time slot picker. Dates are
 * "YYYY-MM-DD" strings and are compared as strings. Internal to this category.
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

export function addYears(iso: string, n: number): string {
  return addMonths(iso, n * 12);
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

/** Today in the ArcTrips time zone, as an ISO date. */
export function todayIso(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone });
}
