import { CircleCheck } from "lucide-react";

export type ProgressBarProps = {
  /** 0 to 100. Drawn to the nearest 5 percent. */
  value: number;
  /** Names the bar, for example "Listing setup". */
  label: string;
  /** Defaults to the rounded percent. */
  valueText?: string;
  showLabel?: boolean;
};

/** Fill widths in 5 percent steps, indexed by value / 5. Static, so Tailwind sees every class. */
const fillClass = [
  "w-0",
  "w-1/20",
  "w-2/20",
  "w-3/20",
  "w-4/20",
  "w-5/20",
  "w-6/20",
  "w-7/20",
  "w-8/20",
  "w-9/20",
  "w-10/20",
  "w-11/20",
  "w-12/20",
  "w-13/20",
  "w-14/20",
  "w-15/20",
  "w-16/20",
  "w-17/20",
  "w-18/20",
  "w-19/20",
  "w-full",
] as const;

/** A determinate bar for uploads and setup progress. At 100 it says "Done" with an icon. Server component. */
export default function ProgressBar({ value, label, valueText, showLabel = true }: ProgressBarProps) {
  const clamped = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  const done = clamped >= 100;
  const text = done ? "Done" : (valueText ?? `${Math.round(clamped)}%`);
  const fill = fillClass[Math.round(clamped / 5)];
  return (
    <div className="flex w-full flex-col gap-2">
      {showLabel ? (
        <div className="flex items-center justify-between gap-4 text-control">
          <span className="font-medium text-neutral-800">{label}</span>
          {done ? (
            <span className="inline-flex items-center gap-1 font-semibold text-success-700">
              <CircleCheck size={16} strokeWidth={2} aria-hidden="true" />
              {text}
            </span>
          ) : (
            <span className="tabular-nums text-neutral-600">{text}</span>
          )}
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={text}
        className="h-1 w-full overflow-hidden rounded-full bg-neutral-100"
      >
        <div className={["h-full rounded-full transition-all duration-250 ease-arc", fill, done ? "bg-success-600" : "bg-azure-600"].join(" ")} />
      </div>
    </div>
  );
}
