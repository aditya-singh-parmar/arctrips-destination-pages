"use client";

import { Star } from "lucide-react";
import { useId, useState } from "react";

export type RatingInputProps = {
  name: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** One word per star, from 1 to 5. */
  words?: readonly [string, string, string, string, string];
  /** Adds a Clear button once a rating is chosen. */
  clearable?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  /** Ids of the hint or error text from FormField. */
  describedBy?: string;
  /** Names the group when no FormField legend does. */
  label?: string;
};

const defaultWords = ["Poor", "Fair", "Good", "Very good", "Excellent"] as const;
const slots = [1, 2, 3, 4, 5] as const;

/** A rating out of five as a radio group of stars with 44px targets, the chosen word and "4 of 5" beside it. Wrap it in FormField group. */
export default function RatingInput({ name, value, defaultValue, onChange, words = defaultWords, clearable = false, invalid = false, disabled = false, describedBy, label }: RatingInputProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue ?? 0);
  const [hover, setHover] = useState(0);
  const current = value ?? inner;
  const shown = hover || current;

  function pick(n: number) {
    if (value === undefined) setInner(n);
    onChange?.(n);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4">
      <div role="radiogroup" aria-label={label} aria-describedby={describedBy} onPointerLeave={() => setHover(0)} className="flex">
        {slots.map((n) => (
          <label
            key={n}
            onPointerEnter={() => !disabled && setHover(n)}
            className={`relative flex size-11 items-center justify-center rounded-control has-focus-visible:ring-3 has-focus-visible:ring-azure-600/50 ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${invalid ? "text-error-600" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={n}
              checked={current === n}
              disabled={disabled}
              aria-label={`${n} of 5, ${words[n - 1]}`}
              aria-invalid={invalid ? true : undefined}
              onChange={() => pick(n)}
              className="sr-only"
            />
            <Star
              size={24}
              strokeWidth={2}
              aria-hidden="true"
              className={n <= shown ? "fill-warning-fill text-warning-fill" : invalid ? "text-error-600" : "text-neutral-600/40"}
            />
          </label>
        ))}
      </div>
      <p id={`${uid}-readout`} aria-live="polite" className="flex min-h-tap items-center gap-2 text-control font-medium tabular-nums text-neutral-900">
        {current > 0 ? `${words[current - 1]}, ${current} of 5` : <span className="font-normal text-neutral-600">Not rated</span>}
        {clearable && current > 0 && !disabled ? (
          <button
            type="button"
            onClick={() => pick(0)}
            className="inline-flex min-h-tap items-center rounded-control px-2 text-control font-medium text-azure-700 underline underline-offset-4 transition-colors duration-150 ease-arc hover:text-azure-800"
          >
            Clear
          </button>
        ) : null}
      </p>
    </div>
  );
}
