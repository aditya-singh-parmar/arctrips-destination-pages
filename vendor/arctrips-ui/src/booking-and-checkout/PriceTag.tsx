import { formatMoney, formatMoneyCents, formatPrice } from "../lib/format";
import type { PriceUnit } from "../lib/types";

/**
 * panel: 17px/500 ink, for a rate inside a list row.
 * card: 20px/600 azure-600, the price of a listing card.
 * summary: 20px/600 azure-600, the price in a summary list or panel.
 * section: 24px/600, the total of a checkout.
 */
export type PriceTagSize = "panel" | "card" | "summary" | "section";
export type PriceTagTone = "navy" | "muted" | "onNavy";

export type PriceTagProps = {
  /** Canadian dollars. Whole dollars unless `cents` is set. Written through formatMoney. */
  amount: number;
  /** The Price unit. Writes "per night", "per person", "per trip" or "per hour" after the amount. */
  unit?: PriceUnit;
  /** Replaces the unit words, for example "total" or "CAD". Use it for a figure that is not a rate. */
  unitLabel?: string;
  /** A small word before the amount, for example "From". */
  lead?: string;
  /** panel is the default. card and summary are 20px azure prices. section is the 24px total. */
  size?: PriceTagSize;
  /** muted steps the amount back, for a cancelled booking. onNavy is for navy grounds and photography. */
  tone?: PriceTagTone;
  /** Prints two decimals, for example $303.91. */
  cents?: boolean;
};

const amountSize: Record<PriceTagSize, string> = {
  panel: "text-body font-medium",
  card: "text-title font-semibold",
  summary: "text-title font-semibold",
  section: "text-title-lg font-semibold",
};

const accent: Record<PriceTagSize, boolean> = { panel: false, card: true, summary: true, section: false };

const amountTone: Record<PriceTagTone, string> = { navy: "text-neutral-900", muted: "text-neutral-600", onNavy: "text-paper" };
const noteTone: Record<PriceTagTone, string> = { navy: "text-neutral-600", muted: "text-neutral-600", onNavy: "text-paper" };

/** "per night", taken from the same words formatPrice writes, so a unit is never spelled twice. */
function unitWords(unit: PriceUnit): string {
  return formatPrice({ amount: 0, unit }).slice(formatMoney(0).length).trim();
}

/**
 * The one way ArcTrips shows a price: the amount is the loudest thing, and
 * the unit steps back on the same baseline right after it. Inline, so put it
 * in a paragraph, a dd or a flex row. Server component.
 */
export default function PriceTag({ amount, unit, unitLabel, lead, size = "panel", tone = "navy", cents = false }: PriceTagProps) {
  const note = unitLabel ?? (unit ? unitWords(unit) : undefined);
  const color = tone === "navy" && accent[size] ? "text-azure-600" : amountTone[tone];
  return (
    <span className="whitespace-nowrap tabular-nums">
      {lead ? <span className={`text-control font-normal ${noteTone[tone]}`}>{`${lead} `}</span> : null}
      <span className={`${amountSize[size]} ${color}`}>{cents ? formatMoneyCents(amount) : formatMoney(amount)}</span>
      {note ? <span className={`text-control font-normal ${noteTone[tone]}`}>{` ${note}`}</span> : null}
    </span>
  );
}
