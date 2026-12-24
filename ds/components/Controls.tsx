"use client";
import { useId } from "react";
import { cx } from "../cx";

type Option<T extends string> = { value: T; label: string };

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
