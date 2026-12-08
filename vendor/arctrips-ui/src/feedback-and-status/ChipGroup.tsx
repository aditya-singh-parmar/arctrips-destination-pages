"use client";

import { Check, type LucideIcon } from "lucide-react";
import { useRef, type KeyboardEvent } from "react";
import { chipBase, chipDisabled, chipRest, chipSelected } from "./Chip";

export type ChipOption = { value: string; label: string; icon?: LucideIcon; count?: number; disabled?: boolean };

export type ChipGroupProps = {
  options: ChipOption[];
  /** The chosen value, or null for none. */
  value: string | null;
  onChange: (value: string) => void;
  /** Names the group for assistive tech, for example "Sort by". */
  label: string;
  /** `false` drops the check on the chosen chip, for the host filter pills. Default true. */
  check?: boolean;
};

/**
 * A single-select row of chips, as a radio group. One chip is chosen at a
 * time; arrow keys move and choose, Home and End jump. Use Chip for filters
 * that combine. Client component.
 */
export default function ChipGroup({ options, value, onChange, label, check = true }: ChipGroupProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const open = options.flatMap((o, i) => (o.disabled ? [] : [i]));
  const chosen = options.findIndex((o) => o.value === value && !o.disabled);
  const tabbable = chosen >= 0 ? chosen : (open[0] ?? -1);

  function choose(index: number) {
    onChange(options[index].value);
    buttons.current[index]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (open.length === 0) return;
    const position = open.indexOf(index);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      choose(open[(position + 1) % open.length]);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      choose(open[(position - 1 + open.length) % open.length]);
    } else if (event.key === "Home") {
      event.preventDefault();
      choose(open[0]);
    } else if (event.key === "End") {
      event.preventDefault();
      choose(open[open.length - 1]);
    }
  }

  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-3">
      {options.map((option, index) => {
        const on = option.value === value && !option.disabled;
        const Lead = on && check ? Check : option.icon;
        return (
          <button
            key={option.value}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={option.disabled}
            tabIndex={index === tabbable ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={[chipBase, option.disabled ? chipDisabled : on ? chipSelected : chipRest].join(" ")}
          >
            {Lead ? <Lead size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
            {option.label}
            {option.count !== undefined ? <span className="font-normal tabular-nums">{option.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
