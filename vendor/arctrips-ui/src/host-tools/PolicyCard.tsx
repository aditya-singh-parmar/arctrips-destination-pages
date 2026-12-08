"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { Badge } from "../feedback-and-status";

export type PolicyCardProps = {
  /** Shared by every card in the group, so the browser treats them as one radio group. */
  name: string;
  value: string;
  /** The policy name, for example "Balanced". */
  title: string;
  /** One line that says what a guest gets back. */
  summary: string;
  /** A short tag beside the name, for example "Most popular". */
  badge?: { label: string; tone?: "brand" | "ocean" };
  /** The rules behind the summary. Shown under a View details link. Leave out for no link. */
  details?: readonly string[];
  checked: boolean;
  onSelect: (value: string) => void;
  /** An extra choice for the chosen policy only: a checkbox, its words and its state. Hidden until the card is chosen. */
  nonRefundable?: { label: string; description: string; checked: boolean; onChange: (checked: boolean) => void };
  invalid?: boolean;
  disabled?: boolean;
};

const cardBase = "rounded-card transition-colors duration-150 ease-arc";

/** One selectable cancellation policy: a radio at the right, an inline badge, a View details link and an optional non-refundable row. Put cards in a role="radiogroup" with a 12px gap. */
export default function PolicyCard({ name, value, title, summary, badge, details, checked, onSelect, nonRefundable, invalid = false, disabled = false }: PolicyCardProps) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);

  const ground = checked ? "bg-azure-100" : "bg-paper hover:bg-neutral-50";
  const ring = checked || focused ? "ring-2 ring-azure-600" : invalid ? "ring-1 ring-error-600" : "ring-1 ring-neutral-200";

  return (
    <div className={`${cardBase} ring-inset ${ground} ${ring} ${focused ? "outline-3 outline-azure-600/50" : ""} ${disabled ? "opacity-50" : ""}`}>
      <label className={`relative flex items-start gap-4 px-6 pt-6 pb-2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={`${uid}-summary`}
          onChange={() => onSelect(value)}
          onFocus={(event) => setFocused(event.currentTarget.matches(":focus-visible"))}
          onBlur={() => setFocused(false)}
          className="peer sr-only"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2 text-subtitle font-semibold text-navy">
            {title}
            {badge ? <Badge tone={badge.tone ?? "brand"}>{badge.label}</Badge> : null}
          </span>
          <span id={`${uid}-summary`} className="text-control text-neutral-700">
            {summary}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-paper ring-2 ring-neutral-300 ring-inset peer-checked:ring-azure-600"
        >
          <span className={`size-3 rounded-full bg-azure-600 ${checked ? "" : "hidden"}`} />
        </span>
      </label>
      {details && details.length > 0 ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${uid}-details`}
            onClick={() => setOpen(!open)}
            className="mr-2 mb-1 ml-4 inline-flex min-h-tap items-center gap-1 rounded-control px-1 text-control font-medium text-azure-700 outline-none hover:text-azure-800 hover:underline focus-visible:ring-3 focus-visible:ring-azure-600/50"
          >
            <span>{open ? "Hide details" : "View details"}</span>
            <ChevronDown size={16} strokeWidth={2} aria-hidden="true" className={`transition-transform duration-150 ease-arc ${open ? "rotate-180" : ""}`} />
          </button>
          <div id={`${uid}-details`} hidden={!open} className="px-6 pb-2">
            <ul className="flex list-disc flex-col gap-1 pl-6 text-control text-neutral-700">
              {details.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
      {nonRefundable && checked ? (
        <div className="mx-6 mt-2 mb-6 border-t border-azure-250 pt-4">
          <label className="flex min-h-tap w-full cursor-pointer items-start gap-3">
            <span className="relative mt-1 size-6 shrink-0">
              <input
                type="checkbox"
                checked={nonRefundable.checked}
                onChange={(event) => nonRefundable.onChange(event.target.checked)}
                className="peer absolute top-1/2 left-1/2 size-tap -translate-1/2 cursor-pointer appearance-none rounded-full opacity-0"
              />
              <span className="flex size-full items-center justify-center rounded-choice bg-paper text-transparent ring-2 ring-neutral-400 ring-inset peer-checked:bg-azure-600 peer-checked:text-paper peer-checked:ring-0 peer-focus-visible:ring-3 peer-focus-visible:ring-azure-600/50">
                <Check size={16} strokeWidth={2} aria-hidden="true" />
              </span>
            </span>
            <span className="flex flex-1 flex-col gap-1">
              <span className="text-control font-medium text-navy">{nonRefundable.label}</span>
              <span className="text-control text-neutral-600">{nonRefundable.description}</span>
            </span>
          </label>
        </div>
      ) : null}
    </div>
  );
}
