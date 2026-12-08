"use client";
import { useId } from "react";
import { cx } from "../cx";

type Option<T extends string> = { value: T; label: string };

/**
 * Filter chips: one choice from a short list ("Length", "Interest"). A radio group drawn as chips, so arrows move
 * the choice and the group is one tab stop. The chosen chip is navy, as on the island map.
 */
export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <label
            key={o.value}
            className={cx(
              "inline-flex min-h-10 cursor-pointer items-center rounded-control px-3.5 text-small font-medium ring-1 ring-inset transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-azure-600",
              on ? "bg-navy text-paper ring-navy" : "bg-paper text-neutral-800 ring-neutral-200 hover:ring-neutral-600",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

/** Two or three exclusive views of the same thing ("Relaxed" or "Fast-paced"). A radio group drawn as one bar. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: Option<T>[]; value: T; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-control bg-neutral-100 p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <label
            key={o.value}
            className={cx(
              "inline-flex min-h-10 cursor-pointer items-center rounded-control px-4 text-small font-medium transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-azure-600",
              on ? "bg-paper text-neutral-900 ring-1 ring-neutral-200 ring-inset" : "text-neutral-700 hover:text-neutral-900",
            )}
          >
            <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

/** The one text field style: 48px, the same height as a button. */
export const fieldClass =
  "min-h-12 w-full rounded-control bg-paper px-4 text-body text-neutral-900 ring-1 ring-neutral-300 ring-inset placeholder:text-neutral-600 transition-shadow duration-200 hover:ring-neutral-400 focus:ring-2 focus:ring-azure-600 focus:outline-none";
