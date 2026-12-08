import { Check } from "lucide-react";
import NavAnchor from "./NavAnchor";

export type Step = {
  label: string;
  href?: string;
  /** Stages variant: where the reader is inside this stage, "2 of 6". Fills the active pill. */
  progress?: { current: number; total: number };
};

export type StepIndicatorProps = {
  /** Three to six steps, in order. */
  steps: Step[];
  /** The current step, starting at 0. */
  current: number;
  /** The accessible name of the navigation. Default "Progress". */
  label?: string;
  /**
   * "steps" (default) is the numbered line with rules. "stages" is a row of pills for a long flow
   * split into three or more stages: the active pill shows its name and "k of n", done stages
   * collapse to an ocean check, upcoming ones show their number. It is a plain list, never links.
   * Pass `current` equal to `steps.length` for the all done state.
   * "segments" is the dialog progress: one rounded segment per step (azure up to and including the current one),
   * and under it "Step n of N" in bold with the name of the current step at the right. Read as a progress bar, not a list of links.
   */
  variant?: "steps" | "stages" | "segments";
};

/** Fill widths in 5 percent steps, indexed by percent / 5. Static, so Tailwind sees every class. */
const fillClass = [
  "w-0", "w-1/20", "w-2/20", "w-3/20", "w-4/20", "w-5/20", "w-6/20", "w-7/20", "w-8/20", "w-9/20", "w-10/20",
  "w-11/20", "w-12/20", "w-13/20", "w-14/20", "w-15/20", "w-16/20", "w-17/20", "w-18/20", "w-19/20", "w-full",
] as const;

const pill = "relative flex h-10 min-w-10 items-center justify-center gap-2 overflow-hidden rounded-full text-control font-semibold tabular-nums";

function StagePills({ steps, current, label }: { steps: Step[]; current: number; label: string }) {
  const allDone = current >= steps.length;
  return (
    <ol aria-label={label} className="@container flex w-full gap-2">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        const total = step.progress?.total ?? 0;
        const at = step.progress?.current ?? 0;
        const percent = total > 0 ? Math.min(100, Math.max(0, Math.round(((at / total) * 100) / 5) * 5)) : 0;
        if (active) {
          return (
            <li key={step.label} aria-current="step" className={`${pill} min-w-0 flex-1 justify-start bg-azure-100 py-0 pr-3 pl-1 text-neutral-900`}>
              <span aria-hidden="true" className={`absolute inset-y-0 left-0 bg-azure-200 ${fillClass[percent / 5]}`} />
              <span aria-hidden="true" className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-azure-600 text-paper">
                {index + 1}
              </span>
              <span className="relative whitespace-nowrap">{step.label}</span>
              {total > 0 ? (
                <span className="relative ml-auto hidden font-medium whitespace-nowrap text-neutral-700 @sm:inline">
                  {at} of {total}
                </span>
              ) : null}
              <span className="sr-only">
                , current stage{total > 0 ? `, step ${at} of ${total}` : ""}
              </span>
            </li>
          );
        }
        return (
          <li
            key={step.label}
            className={`${pill} ${allDone ? "flex-1" : "flex-none"} ${done ? "bg-ocean-200 text-ocean-700" : "bg-neutral-100 text-neutral-600"}`}
          >
            <span aria-hidden="true" className="inline-flex size-10 items-center justify-center">
              {done ? <Check size={14} strokeWidth={3} /> : index + 1}
            </span>
            <span className="sr-only">
              {step.label}, {done ? "done" : "not started"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Segment counts up to eight. Static, so Tailwind sees every class. */
const segmentCols = ["grid-cols-1", "grid-cols-1", "grid-cols-2", "grid-cols-3", "grid-cols-4", "grid-cols-5", "grid-cols-6", "grid-cols-7", "grid-cols-8"] as const;

function Segments({ steps, current, label }: { steps: Step[]; current: number; label: string }) {
  const at = Math.min(Math.max(current, 0), steps.length - 1);
  return (
    <div className="w-full">
      <div role="progressbar" aria-label={label} aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={at + 1} aria-valuetext={`Step ${at + 1} of ${steps.length}: ${steps[at]?.label}`} className={`grid gap-1 ${segmentCols[Math.min(steps.length, 8)]}`}>
        {steps.map((step, index) => (
          <span key={step.label} aria-hidden="true" className={`block h-1.5 rounded-full transition-colors duration-250 ease-arc ${index <= at ? "bg-azure-600" : "bg-neutral-100"}`} />
        ))}
      </div>
      <p className="mt-2 flex justify-between gap-2 text-control tabular-nums text-neutral-600">
        <span className="font-semibold text-navy">
          Step {at + 1} of {steps.length}
        </span>
        <span className="min-w-0 text-right">{steps[at]?.label}</span>
      </p>
    </div>
  );
}

const marker = "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-control font-medium tabular-nums";
const markerDone = "bg-ocean-700 text-paper";
const markerCurrent = "bg-azure-600 text-paper";
const markerUpcoming = "border border-neutral-150 bg-neutral-50 text-neutral-600";

const dot = "size-2 rounded-full";

/**
 * Shows where the reader is in a multi-step flow. Use it for three to six
 * steps. Below md only the current step shows, as a line with a row of dots.
 * Server component.
 */
export default function StepIndicator({ steps, current, label = "Progress", variant = "steps" }: StepIndicatorProps) {
  if (variant === "segments") return <Segments steps={steps} current={current} label={label} />;
  if (variant === "stages") return <StagePills steps={steps} current={current} label={label} />;
  const lastIndex = steps.length - 1;
  return (
    <nav aria-label={label} className="w-full">
      <ol className="hidden flex-wrap items-center gap-3 md:flex">
        {steps.map((step, index) => {
          const done = index < current;
          const isCurrent = index === current;
          const status = done ? "completed" : isCurrent ? "current step" : "not started";
          const labelClass = isCurrent ? "font-medium text-neutral-900" : "font-normal text-neutral-600";
          const text = (
            <>
              {step.label}
              <span className="sr-only">, {status}</span>
            </>
          );
          return (
            <li key={step.label} aria-current={isCurrent ? "step" : undefined} className="flex items-center gap-3">
              <span aria-hidden="true" className={`${marker} ${done ? markerDone : isCurrent ? markerCurrent : markerUpcoming}`}>
                {done ? <Check size={12} strokeWidth={3} /> : index + 1}
              </span>
              {done && step.href ? (
                <NavAnchor
                  href={step.href}
                  className={`inline-flex min-h-tap items-center text-control whitespace-nowrap underline-offset-4 transition-colors duration-150 ease-arc hover:text-neutral-900 hover:underline active:text-azure-700 ${labelClass}`}
                >
                  {text}
                </NavAnchor>
              ) : (
                <span className={`text-control whitespace-nowrap ${labelClass}`}>{text}</span>
              )}
              {index === lastIndex ? null : <span aria-hidden="true" className="h-px w-6 bg-neutral-150 md:w-12" />}
            </li>
          );
        })}
      </ol>
      <div className="flex flex-col gap-3 md:hidden">
        <p className="text-control font-medium tabular-nums text-neutral-900">
          Step {current + 1} of {steps.length}: {steps[current]?.label}
        </p>
        <div aria-hidden="true" className="flex gap-2">
          {steps.map((step, index) => (
            <span key={step.label} className={`${dot} ${index < current ? "bg-ocean-700" : index === current ? "bg-azure-600" : "bg-neutral-300"}`} />
          ))}
        </div>
      </div>
    </nav>
  );
}
