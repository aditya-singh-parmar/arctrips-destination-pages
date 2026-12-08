import type { ReactNode } from "react";
import { EmptyState, Skeleton } from "../feedback-and-status";
import { formatMoney, formatMoneyCents } from "../lib/format";
import type { PriceLine } from "../lib/types";
import PriceTag, { type PriceTagSize } from "./PriceTag";

export type DuePlate = {
  /** For example "Due today". */
  label: string;
  amount: number;
  /** One sentence under the figure, from the caller. */
  text: string;
};

export type PriceBreakdownProps = {
  lines: PriceLine[];
  /** The label of the last row. */
  totalLabel?: string;
  /** section is the 24px checkout total. summary and panel suit a denser card. */
  totalSize?: PriceTagSize;
  /** The rule above the total: a 1px hairline, or a 2px ocean-600 rule for a checkout. */
  emphasis?: "hairline" | "rule";
  /** Prints two decimals on every figure. */
  cents?: boolean;
  /** The currency code after the total. */
  totalCode?: string;
  /** One line under the total, in neutral-600. */
  note?: ReactNode;
  /** An ocean-100 plate under the total for what is paid now. */
  duePlate?: DuePlate;
  state?: "loading" | "error" | "ready";
  onRetry?: () => void;
};

/** Sum of the amounts, with credits subtracted. The one place the total is worked out. */
export function priceTotal(lines: readonly PriceLine[]): number {
  return lines.reduce((sum, line) => sum + (line.credit ? -line.amount : line.amount), 0);
}

const skeletonRows = [0, 1, 2, 3];

/**
 * The lines that make up a price and the total. It renders the lines it is
 * given and adds them up; it never works out a fee or a tax. Server component.
 * The error state needs onRetry from a client parent.
 */
export default function PriceBreakdown({
  lines,
  totalLabel = "Total",
  totalSize = "section",
  emphasis = "hairline",
  cents = true,
  totalCode = "CAD",
  note,
  duePlate,
  state = "ready",
  onRetry,
}: PriceBreakdownProps) {
  if (state === "loading") {
    return (
      <div aria-busy="true" className="flex flex-col gap-3">
        <p className="sr-only">Loading price</p>
        <div className="flex flex-col gap-2">
          {skeletonRows.map((row) => (
            <div key={row} className="flex h-5 items-center justify-between gap-4">
              <div className="w-1/2">
                <Skeleton />
              </div>
              <div className="w-1/4">
                <Skeleton />
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-neutral-150 pt-3">
          <div className="w-1/4">
            <Skeleton />
          </div>
          <div className="w-1/3">
            <Skeleton height={totalSize === "section" ? 8 : 6} />
          </div>
        </div>
      </div>
    );
  }

  if (state === "error") {
    return <EmptyState tone="error" size="sm" title="The price did not load" body="Nothing was lost. Your dates and guests are saved." onRetry={onRetry} />;
  }

  const money = cents ? formatMoneyCents : formatMoney;
  const total = priceTotal(lines);
  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col gap-2">
        {lines.map((line, index) => (
          <div key={`${line.label}-${index}`} className="flex items-baseline justify-between gap-4">
            <dt className={["flex flex-col text-control", line.credit ? "text-ocean-800" : "text-neutral-600"].join(" ")}>
              {line.label}
              {line.note ? <span className="text-control text-neutral-600">{line.note}</span> : null}
            </dt>
            <dd className={["text-right text-control tabular-nums", line.credit ? "text-ocean-800" : "text-neutral-900"].join(" ")}>
              {line.credit ? (
                <>
                  <span className="sr-only">Credit </span>
                  <span aria-hidden="true">-</span>
                </>
              ) : null}
              {money(line.amount)}
            </dd>
          </div>
        ))}
      </dl>
      <dl className={["pt-3", emphasis === "rule" ? "border-t-2 border-ocean-600" : "border-t border-neutral-150"].join(" ")}>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-body font-medium text-neutral-900">{totalLabel}</dt>
          <dd className="text-right">
            <PriceTag amount={total} unitLabel={totalCode} size={totalSize} cents={cents} />
          </dd>
        </div>
      </dl>
      {note ? <p className="text-control text-neutral-600">{note}</p> : null}
      {duePlate ? (
        <div className="flex flex-col gap-1 rounded-control bg-ocean-100 p-3 text-ocean-800">
          <p className="flex items-baseline justify-between gap-4">
            <span className="text-control font-medium">{duePlate.label}</span>
            <span className="text-subtitle font-semibold tabular-nums">{money(duePlate.amount)}</span>
          </p>
          <p className="text-control">{duePlate.text}</p>
        </div>
      ) : null}
    </div>
  );
}
