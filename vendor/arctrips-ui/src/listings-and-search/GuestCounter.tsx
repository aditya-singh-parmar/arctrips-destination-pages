"use client";

import { Minus, Plus } from "lucide-react";
import { IconButton } from "../buttons-and-links";
import { formatCount } from "../lib/format";
import type { GuestValue } from "./guestSummary";

export type GuestRow = "adults" | "children" | "infants" | "pets";

export type GuestCounterProps = {
  value: GuestValue;
  onChange: (value: GuestValue) => void;
  /** Adults plus children. Infants and pets do not count toward it. */
  max?: number;
  minAdults?: number;
  /** Which rows to draw, in order. Children read "Aged 12 and under" when infants are not a row. */
  rows?: GuestRow[];
};

// ASSUMPTION: infants and pets are capped so the stepper is bounded. Not a business rule.
const MAX_INFANTS = 5;
const MAX_PETS = 3;

const defaultRows: GuestRow[] = ["adults", "children", "infants"];

type RowCopy = { label: string; hint: string; fewer: string; more: string };

function copyFor(key: GuestRow, withInfants: boolean): RowCopy {
  switch (key) {
    case "adults":
      return { label: "Adults", hint: "Aged 13 and over", fewer: "Fewer adults", more: "More adults" };
    case "children":
      return { label: "Children", hint: withInfants ? "Aged 2 to 12" : "Aged 12 and under", fewer: "Fewer children", more: "More children" };
    case "infants":
      return { label: "Infants", hint: "Under 2", fewer: "Fewer infants", more: "More infants" };
    case "pets":
      return { label: "Pets", hint: "Dogs and cats", fewer: "Fewer pets", more: "More pets" };
  }
}

/** Steppers for adults, children, infants and pets, with a capacity limit. */
export default function GuestCounter({ value, onChange, max, minAdults = 1, rows = defaultRows }: GuestCounterProps) {
  const seats = value.adults + value.children;
  const atMax = max !== undefined && seats >= max;
  const withInfants = rows.includes("infants");

  const countOf = (key: GuestRow) => value[key] ?? 0;
  const change = (key: GuestRow, delta: number) => onChange({ ...value, [key]: countOf(key) + delta });

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-4">
        {rows.map((key) => {
          const row = copyFor(key, withInfants);
          const min = key === "adults" ? minAdults : 0;
          const count = countOf(key);
          const plusDisabled = key === "infants" ? count >= MAX_INFANTS : key === "pets" ? count >= MAX_PETS : atMax;
          return (
            <li key={key} className="flex min-h-tap items-center justify-between gap-4">
              <div className="flex min-w-0 flex-col gap-1">
                <span className="text-body font-medium text-neutral-900">{row.label}</span>
                <span className="text-control text-neutral-600">{row.hint}</span>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <IconButton icon={Minus} variant="outline" size="md" label={row.fewer} disabled={count <= min} onClick={() => change(key, -1)} />
                <span className="w-8 text-center text-body font-medium text-neutral-900 tabular-nums" aria-live="polite">
                  {count}
                </span>
                <IconButton icon={Plus} variant="outline" size="md" label={row.more} disabled={plusDisabled} onClick={() => change(key, 1)} />
              </div>
            </li>
          );
        })}
      </ul>
      {/* Always rendered, so the note appearing never moves the rows. */}
      <p className="min-h-6 text-control text-neutral-600" role="status">
        {max !== undefined && atMax ? `This listing takes up to ${formatCount(max, "guest", "guests")}.` : ""}
      </p>
    </div>
  );
}
