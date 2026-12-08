"use client";

import type { LucideIcon } from "lucide-react";
import { useId } from "react";

export type SwitchProps = {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Where the label sits. "start" puts the label left and the switch right, filling the row. */
  labelPosition?: "start" | "end";
  /** "md" is a 32 by 18px track, "sm" is 24 by 14px. */
  size?: "md" | "sm";
  /**
   * "plain" (default) is a bare row. "row" is a bordered, 72px row with the icon in a tinted circle,
   * the title, a one-line description and a 48 by 28px switch on the right. It ignores `labelPosition` and `size`.
   */
  variant?: "plain" | "row";
  /** The icon in the tinted circle. Row variant only. Hidden below sm to give the text room, unless `iconAlways`. */
  icon?: LucideIcon;
  /** Row variant only. Keeps the icon at every width, as the listing wizard's safety rows do. Default false. */
  iconAlways?: boolean;
  /** `default` sets the label at 14px weight 500 in ink. `title` sets it as a row title: 17px, weight 600, navy. */
  emphasis?: "default" | "title";
};

const trackSize = { md: "h-4.5 w-8", sm: "h-3.5 w-6" } as const;
const thumbSize = { md: "size-4", sm: "size-3" } as const;
const thumbTravel = { md: "translate-x-3.5", sm: "translate-x-2.5" } as const;

/** An on or off setting that applies at once. The whole row is the button, so the hit area is 44px high. */
export default function Switch({ label, description, checked, onChange, disabled = false, labelPosition = "start", size = "md", variant = "plain", icon: Icon, iconAlways = false, emphasis = "default" }: SwitchProps) {
  const uid = useId();
  const labelId = `${uid}-label`;
  const titleClass =
    emphasis === "title"
      ? "text-body leading-snug font-semibold text-navy"
      : variant === "row"
        ? "text-control font-medium text-heading"
        : "text-control font-medium text-neutral-900";
  const descriptionId = `${uid}-description`;
  if (variant === "row") {
    const rowState = disabled
      ? "cursor-not-allowed bg-neutral-50 opacity-50 ring-neutral-200"
      : checked
        ? "cursor-pointer bg-azure-100 ring-azure-250"
        : "cursor-pointer bg-paper ring-neutral-200";
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={description ? descriptionId : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`group flex min-h-18 w-full items-center gap-3 rounded-card px-4 py-4 text-left ring-1 ring-inset transition-colors duration-150 ease-arc focus-visible:ring-2 focus-visible:ring-azure-600 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-azure-600/50 sm:gap-4 ${rowState}`}
      >
        {Icon ? (
          <span
            aria-hidden="true"
            className={`${iconAlways ? "inline-flex" : "hidden sm:inline-flex"} size-11 shrink-0 items-center justify-center rounded-full text-azure-700 transition-colors duration-150 ease-arc ${checked ? "bg-paper" : "bg-azure-100"}`}
          >
            <Icon size={20} strokeWidth={2} />
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col">
          <span id={labelId} className={titleClass}>
            {label}
          </span>
          {description ? (
            <span id={descriptionId} className="text-control text-neutral-600">
              {description}
            </span>
          ) : null}
        </span>
        <span className={`inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-150 ease-arc ${checked ? "bg-azure-600" : "bg-neutral-300"}`}>
          <span className={`size-5 rounded-full bg-paper shadow-lift transition-transform duration-150 ease-arc ${checked ? "translate-x-5" : "translate-x-0"}`} />
        </span>
      </button>
    );
  }
  const track = (
    <span
      className={`inline-flex shrink-0 items-center rounded-full p-px transition-colors duration-150 ease-arc group-focus-visible:ring-3 group-focus-visible:ring-azure-600/50 ${trackSize[size]} ${checked ? "bg-azure-600" : "bg-neutral-200"} ${disabled ? "opacity-50" : ""}`}
    >
      <span className={`rounded-full bg-paper transition-transform duration-150 ease-arc ${thumbSize[size]} ${checked ? thumbTravel[size] : "translate-x-0"}`} />
    </span>
  );
  const text = (
    <span className="flex min-w-0 flex-col">
      <span id={labelId} className={`${emphasis === "title" ? "text-body leading-snug font-semibold" : "text-control font-medium"} ${disabled ? "text-neutral-600" : emphasis === "title" ? "text-navy" : "text-neutral-900"}`}>
        {label}
      </span>
      {description ? (
        <span id={descriptionId} className="text-control text-neutral-600">
          {description}
        </span>
      ) : null}
    </span>
  );
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`group flex min-h-tap w-full items-center gap-4 py-2 text-left outline-none ${labelPosition === "start" ? "justify-between" : "justify-start"} ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
    >
      {labelPosition === "start" ? (
        <>
          {text}
          {track}
        </>
      ) : (
        <>
          {track}
          {text}
        </>
      )}
    </button>
  );
}
