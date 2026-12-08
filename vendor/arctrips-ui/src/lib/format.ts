/**
 * Formatters that follow the ArcTrips voice rules: CAD with a bare symbol in
 * cards and the code in commitments, "to" for ranges, day then short month,
 * 12-hour times with a spaced lowercase suffix in copy. Components never write
 * a price, date or time string by hand.
 */
import type { Price, PriceUnit } from "./types";

const TZ = "America/Vancouver";

const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });

/** $245 */
export function formatMoney(amount: number): string {
  return money.format(amount);
}

const moneyCents = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", currencyDisplay: "narrowSymbol", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** $7,365.20. Host money surfaces show cents and no currency code. */
export function formatMoneyCents(amount: number): string {
  return moneyCents.format(amount);
}

/** $245 CAD, for checkout, tables and quotes. */
export function formatMoneyCode(amount: number): string {
  return `${money.format(amount)} CAD`;
}

const unitWord: Record<PriceUnit, string> = { night: "per night", person: "per person", trip: "per trip", hour: "per hour" };

/** $245 per night */
export function formatPrice(price: Price): string {
  return `${formatMoney(price.amount)} ${unitWord[price.unit]}`;
}

/** $980 to $1,410 */
export function formatMoneyRange(from: number, to: number): string {
  return `${formatMoney(from)} to ${formatMoney(to)}`;
}

function parts(iso: string) {
  const d = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return {
    day: d.getUTCDate(),
    month: d.toLocaleString("en-CA", { month: "short", timeZone: "UTC" }).replace(".", ""),
    monthLong: d.toLocaleString("en-CA", { month: "long", timeZone: "UTC" }),
    year: d.getUTCFullYear(),
    weekday: d.toLocaleString("en-CA", { weekday: "short", timeZone: "UTC" }),
  };
}

/** 14 Jun. Adds the year when it is not the reference year. */
export function formatDate(iso: string, referenceYear = 2026): string {
  const p = parts(iso);
  return p.year === referenceYear ? `${p.day} ${p.month}` : `${p.day} ${p.month} ${p.year}`;
}

/** 14 June 2026, for prose. */
export function formatDateLong(iso: string): string {
  const p = parts(iso);
  return `${p.day} ${p.monthLong} ${p.year}`;
}

/** July 28, 2026. The long month-first form editorial uses. */
export function formatDateMonthFirst(iso: string): string {
  const p = parts(iso);
  return `${p.monthLong} ${p.day}, ${p.year}`;
}

/** 14 to 18 Jun, or 28 Jun to 2 Jul. */
export function formatDateRange(startIso: string, endIso: string, referenceYear = 2026): string {
  const a = parts(startIso);
  const b = parts(endIso);
  if (startIso.slice(0, 10) === endIso.slice(0, 10)) return formatDate(startIso, referenceYear);
  if (a.month === b.month && a.year === b.year) {
    const year = a.year === referenceYear ? "" : ` ${a.year}`;
    return `${a.day} to ${b.day} ${a.month}${year}`;
  }
  return `${formatDate(startIso, referenceYear)} to ${formatDate(endIso, referenceYear)}`;
}

/** June 2026, for calendar headings and "Hosting since" lines. */
export function formatMonth(iso: string): string {
  const p = parts(iso);
  return `${p.monthLong} ${p.year}`;
}

/** Jun, for chart axis labels. */
export function formatMonthShort(iso: string): string {
  return parts(iso).month;
}

/** Nights between two ISO dates. */
export function nightsBetween(startIso: string, endIso: string): number {
  const ms = new Date(endIso.slice(0, 10)).getTime() - new Date(startIso.slice(0, 10)).getTime();
  return Math.max(0, Math.round(ms / 86_400_000));
}

/** "06:00" becomes "6:00 am". A space before the lowercase suffix (1.6.0, owner ruling 2026-10-06). */
export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h < 12 ? "am" : "pm";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** 2.5 hours, 1 hour, 8 hours. */
export function formatDuration(hours: number): string {
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

/** 4.9 (128) */
export function formatRating(value: number, count: number): string {
  return `${value.toFixed(1)} (${count})`;
}

/** 2 guests, 1 guest */
export function formatCount(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

export const timeZone = TZ;
