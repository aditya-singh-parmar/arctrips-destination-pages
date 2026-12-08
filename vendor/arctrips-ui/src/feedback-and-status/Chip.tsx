import { Check, X, type LucideIcon } from "lucide-react";

export type ChipProps = {
  children: string;
  icon?: LucideIcon;
  /** Toggle mode: the chip is a pressed or unpressed filter. Setting it, or onToggle, makes the chip a toggle. */
  selected?: boolean;
  onToggle?: () => void;
  /** Remove mode: the chip is an applied filter with an X. */
  onRemove?: () => void;
  count?: number;
  disabled?: boolean;
  /** A static summary chip: a 32px pill with no action, for a count or a stage on a photo. Leave it out for a toggle or a removable filter. */
  tone?: "azure" | "ocean" | "neutral" | "paper";
  /** Toggle mode only. `false` drops the check that marks a selected chip, for the host filter pills that show selection by fill and border. Default true. */
  check?: boolean;
  /** `count` is a small 20px pill that opens something, for example "2 calendars" on a calendar row: 12px text in host, a hairline, neutral-700. Its hit area is 44px. Use `onSelect`. Default `filter`. */
  variant?: "filter" | "count";
  /** `count` only. Runs when the pill is pressed. */
  onSelect?: () => void;
  /** `count` only. A red dot before the text, for something that needs attention. Say what it means in the text or the surrounding label. */
  attention?: boolean;
};

const staticTone = {
  azure: "bg-azure-100 text-azure-800",
  ocean: "bg-ocean-100 text-ocean-700",
  neutral: "bg-neutral-50 text-neutral-700 ring-1 ring-neutral-150 ring-inset",
  paper: "bg-paper text-navy shadow-lift",
} as const;

const countClass =
  "relative inline-flex h-5 items-center gap-1 rounded-full border border-neutral-150 bg-paper px-2 text-chip font-chip whitespace-nowrap text-neutral-700 transition-colors duration-150 ease-arc after:absolute after:-inset-x-1 after:-inset-y-3 hover:bg-azure-100 hover:text-azure-800 disabled:cursor-not-allowed disabled:opacity-50";

export const chipBase =
  "inline-flex min-h-tap items-center gap-2 rounded-full border px-chip-x text-control font-medium whitespace-nowrap transition-colors duration-150 ease-arc";

export const chipRest = "border-neutral-200 bg-paper text-chip-ink hover:border-neutral-300 hover:bg-neutral-50 active:bg-neutral-100";
export const chipSelected = "border-chip-on-line bg-azure-100 text-chip-on-ink hover:bg-azure-200 active:bg-azure-250";
export const chipDisabled = "border-neutral-150 bg-neutral-50 text-neutral-400 cursor-not-allowed";

/**
 * A toggleable or removable pill for filters. A toggle shows its selected
 * state by the check, the border and the fill together. A removable chip is
 * a 20px azure-100 pill whose X keeps a 44px hit area. Server-compatible:
 * handlers must come from a client parent.
 */
export default function Chip({ children, icon: Icon, selected, onToggle, onRemove, count, disabled = false, check = true, variant = "filter", onSelect, attention = false, tone }: ChipProps) {
  if (tone && onToggle === undefined && onRemove === undefined && selected === undefined) {
    return (
      <span className={`inline-flex min-h-8 items-center gap-2 rounded-full px-3 py-1 text-control font-medium ${staticTone[tone]}`}>
        {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
        {children}
      </span>
    );
  }
  if (variant === "count") {
    return (
      <button type="button" disabled={disabled} onClick={onSelect} className={countClass}>
        {attention ? <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-error-600" /> : null}
        {children}
      </button>
    );
  }
  const toggle = onToggle !== undefined || selected !== undefined;
  const remove = onRemove !== undefined && !toggle;

  if (remove) {
    return (
      <span
        className={[
          "inline-flex h-5 items-center gap-1 rounded-full bg-azure-100 pl-3 pr-1 text-control font-medium whitespace-nowrap text-azure-800",
          disabled ? "opacity-50" : "",
        ].join(" ")}
      >
        {children}
        <button
          type="button"
          disabled={disabled}
          aria-label={`Remove filter: ${children}`}
          onClick={onRemove}
          className="relative inline-flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ease-arc after:absolute after:-inset-3 hover:bg-azure-200 active:bg-azure-250 disabled:cursor-not-allowed"
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      </span>
    );
  }

  const on = toggle && Boolean(selected);
  const Lead = on && check ? Check : Icon;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={toggle ? on : undefined}
      onClick={disabled ? undefined : onToggle}
      className={[chipBase, disabled ? chipDisabled : on ? chipSelected : chipRest].join(" ")}
    >
      {Lead ? <Lead size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
      {children}
      {count !== undefined ? <span className="font-chip-count count-nums">{count}</span> : null}
    </button>
  );
}
