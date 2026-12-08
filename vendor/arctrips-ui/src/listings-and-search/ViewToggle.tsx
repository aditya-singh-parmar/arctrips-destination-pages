"use client";

import { LayoutGrid, Map, type LucideIcon } from "lucide-react";

export type ViewOption = { value: string; label: string; icon?: LucideIcon };

export type ViewToggleProps = {
  value: string;
  onChange: (value: string) => void;
  /** The views to offer. Grid and Map by default. */
  options?: ViewOption[];
  /** The accessible name of the group. */
  label?: string;
};

const defaultOptions: ViewOption[] = [
  { value: "grid", label: "Grid", icon: LayoutGrid },
  { value: "map", label: "Map", icon: Map },
];

/** Switches how results are shown. Two or three toggle buttons, one pressed. Sits left of SortMenu. */
export default function ViewToggle({ value, onChange, options = defaultOptions, label = "Results view" }: ViewToggleProps) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-card border border-neutral-200 bg-paper">
      {options.map((o, i) => {
        const Icon = o.icon;
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={[
              "inline-flex min-h-tap items-center gap-2 px-4 text-control whitespace-nowrap transition-colors duration-150 ease-arc select-none",
              i === 0 ? "rounded-l-card" : "border-l border-neutral-200",
              i === options.length - 1 ? "rounded-r-card" : "",
              on ? "bg-azure-100 font-medium text-azure-800 hover:bg-azure-200" : "font-normal text-neutral-900 hover:bg-neutral-50 active:bg-neutral-100",
            ].join(" ")}
          >
            {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
