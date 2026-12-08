"use client";

import { CircleAlert, Minus, Plus, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { IconButton } from "../buttons-and-links";
import IconDisc from "../foundations/IconDisc";

export type CounterRowAppearance = "default" | "track";

export type CounterRowProps = {
  label: string;
  /** One line under the label. */
  description?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Draws an IconDisc before the label. */
  icon?: LucideIcon;
  /** `default` is two outline buttons and the count. `track` is a pill stepper on a neutral-50 track with a raised minus and an azure plus, in a row padded 16px by 24px. Stack track rows in a Surface with padding none: each row after the first draws a hairline above it. */
  appearance?: CounterRowAppearance;
  /** Accessible names of the two buttons. Default "Fewer" and "More" followed by the label. */
  fewerLabel?: string;
  moreLabel?: string;
  /** An error under the row, in words. */
  error?: string;
  disabled?: boolean;
};

const stepClass =
  "inline-flex size-tap shrink-0 items-center justify-center rounded-full transition duration-200 ease-arc outline-none select-none motion-safe:active:translate-y-px focus-visible:ring-3 focus-visible:ring-azure-600/50 disabled:pointer-events-none disabled:opacity-40";

/** A labelled stepper: a count with a minus and a plus, optionally led by an icon. Keeps the count between min and max. */
export default function CounterRow({
  label,
  description,
  value,
  onChange,
  min = 0,
  max,
  icon,
  appearance = "default",
  fewerLabel,
  moreLabel,
  error,
  disabled = false,
}: CounterRowProps) {
  const uid = useId();
  const track = appearance === "track";
  const canLess = !disabled && value > min;
  const canMore = !disabled && (max === undefined || value < max);
  const less = fewerLabel ?? `Fewer ${label.toLowerCase()}`;
  const more = moreLabel ?? `More ${label.toLowerCase()}`;

  const rowClass = track
    ? "flex flex-wrap items-center gap-4 border-t border-neutral-150 px-4 py-4 first:border-t-0 sm:px-6"
    : "flex min-h-tap flex-wrap items-center gap-4";

  return (
    <div role="group" aria-labelledby={`${uid}-label`} aria-describedby={error ? `${uid}-error` : undefined} className={rowClass}>
      {icon ? <IconDisc icon={icon} /> : null}
      <div className="flex min-w-20 flex-1 flex-col">
        <span id={`${uid}-label`} className={`${track ? "text-body leading-snug font-semibold text-navy" : "text-body font-medium text-neutral-900"} ${disabled ? "opacity-50" : ""}`}>
          {label}
        </span>
        {description ? <span className="text-control text-neutral-600">{description}</span> : null}
      </div>
      {track ? (
        <div className="flex items-center gap-1 rounded-full bg-neutral-50 p-1 ring-1 ring-neutral-150 ring-inset">
          <button
            type="button"
            aria-label={less}
            disabled={!canLess}
            onClick={() => onChange(value - 1)}
            className={`${stepClass} bg-paper text-neutral-900 ring-1 ring-neutral-900/10 hover:bg-neutral-50 disabled:bg-transparent disabled:ring-0`}
          >
            <Minus size={16} strokeWidth={2} aria-hidden="true" />
          </button>
          <output aria-live="polite" className="min-w-tap text-center text-body font-semibold text-neutral-900 tabular-nums">
            {value}
          </output>
          <button type="button" aria-label={more} disabled={!canMore} onClick={() => onChange(value + 1)} className={`${stepClass} bg-azure-100 text-azure-800 ring-1 ring-neutral-900/10 hover:bg-azure-200 disabled:ring-0`}>
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="flex shrink-0 items-center gap-3">
          <IconButton icon={Minus} variant="outline" label={less} disabled={!canLess} onClick={() => onChange(value - 1)} />
          <output aria-live="polite" className="w-8 text-center text-body font-medium text-neutral-900 tabular-nums">
            {value}
          </output>
          <IconButton icon={Plus} variant="outline" label={more} disabled={!canMore} onClick={() => onChange(value + 1)} />
        </div>
      )}
      {error ? (
        <p id={`${uid}-error`} className="flex basis-full items-start gap-2 text-control font-medium text-error-600">
          <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="mt-1 shrink-0" />
          <span>
            <span className="sr-only">Error: </span>
            {error}
          </span>
        </p>
      ) : null}
    </div>
  );
}
