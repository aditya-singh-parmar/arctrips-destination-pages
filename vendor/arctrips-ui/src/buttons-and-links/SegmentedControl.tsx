"use client";

import type { LucideIcon } from "lucide-react";
import { useRef, type KeyboardEvent } from "react";

type Appearance = "toggle" | "chips" | "track";

export type SegmentedOption = {
  value: string;
  label: string;
  /** Shown below 1024px in place of the label, for example "Jan" for "January". The full label stays the accessible name. */
  shortLabel?: string;
  icon?: LucideIcon;
};

export type SegmentedControlProps = {
  /** Two to five options. */
  options: readonly SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  /** The accessible name of the group, for example "Results view". */
  label: string;
  size?: "sm" | "md";
  fullWidth?: boolean;
  /** Disables the whole control. */
  disabled?: boolean;
  /** `toggle` is the outline item, selected on neutral-50 (view switches). `chips` is the azure tint item, selected navy (months, filters). `track` is one neutral-100 pill track with the selected option raised on paper (two or three choices that sit together, such as which role to look at). */
  appearance?: Appearance;
  /** Wrap onto more lines from 1024px. Below that the row scrolls sideways. */
  wrap?: boolean;
};

const optionBase =
  "inline-flex items-center justify-center gap-2 rounded-full border font-medium whitespace-nowrap transition duration-200 ease-arc select-none outline-none focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50";

const sizeClass = {
  sm: "h-8 text-control relative before:absolute before:inset-x-0 before:-inset-y-2 md:before:hidden",
  md: "h-11 text-control",
} as const;

const padClass = { toggle: "px-4", chips: "px-3", track: "px-4" } as const;

/** The track items: 36px (32px at sm) inside a 4px track, 600 weight, a 44px hit area from the pseudo element. */
const trackOptionBase =
  "relative inline-flex items-center justify-center gap-2 rounded-full border border-transparent font-semibold whitespace-nowrap transition duration-150 ease-arc select-none outline-none not-first:ml-px before:absolute before:inset-x-0 before:-inset-y-1 focus-visible:ring-3 focus-visible:ring-azure-600/50";
const trackSizeClass = { sm: "h-8 text-control", md: "h-9 text-control" } as const;

const idle: Record<Appearance, string> = {
  track: "bg-transparent text-neutral-700 hover:text-navy active:bg-neutral-150",
  toggle: "border-neutral-200 bg-paper text-neutral-900 hover:bg-neutral-50 motion-safe:active:translate-y-px",
  chips: "border-transparent bg-azure-100 text-azure-800 hover:bg-azure-200 motion-safe:active:translate-y-px",
};

const selectedClass: Record<Appearance, string> = {
  track: "bg-paper text-navy shadow-lift",
  toggle: "border-neutral-200 bg-neutral-50 text-neutral-900",
  chips: "border-transparent bg-navy text-paper",
};

const disabledClass: Record<Appearance, { on: string; off: string }> = {
  track: { on: "cursor-not-allowed bg-paper text-navy opacity-50 shadow-lift", off: "cursor-not-allowed bg-transparent text-neutral-700 opacity-50" },
  toggle: { on: "cursor-not-allowed border-neutral-200 bg-neutral-50 text-neutral-900 opacity-50", off: "cursor-not-allowed border-neutral-200 bg-paper text-neutral-900 opacity-50" },
  chips: { on: "cursor-not-allowed border-transparent bg-navy text-paper opacity-50", off: "cursor-not-allowed border-transparent bg-azure-100 text-azure-800 opacity-50" },
};

export default function SegmentedControl({
  options,
  value,
  onChange,
  label,
  size = "md",
  fullWidth = false,
  disabled = false,
  appearance = "toggle",
  wrap = false,
}: SegmentedControlProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const iconSize = 16;
  const checkedIndex = options.findIndex((o) => o.value === value);
  const tabStop = checkedIndex === -1 ? 0 : checkedIndex;

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (disabled) return;
    const last = options.length - 1;
    let next = -1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    if (next === -1) return;
    event.preventDefault();
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled ? true : undefined}
      className={
        appearance === "track"
          ? [fullWidth ? "flex w-full" : "inline-flex", "max-w-full gap-px rounded-full bg-neutral-100 p-1"].join(" ")
          : [fullWidth ? "flex w-full" : "inline-flex", "-m-1 max-w-full gap-2 overflow-x-auto p-1", wrap ? "lg:flex-wrap lg:overflow-visible" : ""].filter(Boolean).join(" ")
      }
    >
      {options.map((option, index) => {
        const selected = index === checkedIndex;
        const Icon = option.icon;
        const stateClass = disabled ? (selected ? disabledClass[appearance].on : disabledClass[appearance].off) : selected ? selectedClass[appearance] : idle[appearance];
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-disabled={disabled ? true : undefined}
            tabIndex={!disabled && index === tabStop ? 0 : -1}
            onClick={() => {
              if (!disabled) onChange(option.value);
            }}
            onKeyDown={(event) => onKeyDown(event, index)}
            aria-label={option.shortLabel ? option.label : undefined}
            className={[appearance === "track" ? trackOptionBase : optionBase, appearance === "track" ? trackSizeClass[size] : sizeClass[size], padClass[appearance], fullWidth ? "flex-1" : "shrink-0", stateClass].join(" ")}
          >
            {Icon ? <Icon size={iconSize} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
            {option.shortLabel ? (
              <>
                <span aria-hidden="true" className="lg:hidden">{option.shortLabel}</span>
                <span aria-hidden="true" className="hidden lg:inline">{option.label}</span>
              </>
            ) : (
              option.label
            )}
          </button>
        );
      })}
    </div>
  );
}
