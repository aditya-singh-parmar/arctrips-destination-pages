import { Check } from "lucide-react";

export type StagePillsProps = {
  /** The stage names, in order. Two to five. */
  stages: readonly string[];
  /** The stage in progress, starting at 0. A value past the last stage marks every stage done. */
  current: number;
  /** The screen the guest is on inside the current stage, 1 to steps. */
  step: number;
  /** How many screens the current stage has. */
  steps: number;
  /** The accessible name of the list. Default "Progress". */
  label?: string;
};

/** Fill widths for a screen k of n, written out so Tailwind sees every class. Anything past 8 screens rounds to twelfths. */
const fillClass: Record<string, string> = {
  "0/1": "w-0",
  "1/1": "w-full",
  "0/2": "w-0",
  "1/2": "w-1/2",
  "2/2": "w-full",
  "0/3": "w-0",
  "1/3": "w-1/3",
  "2/3": "w-2/3",
  "3/3": "w-full",
  "0/4": "w-0",
  "1/4": "w-1/4",
  "2/4": "w-1/2",
  "3/4": "w-3/4",
  "4/4": "w-full",
  "0/5": "w-0",
  "1/5": "w-1/5",
  "2/5": "w-2/5",
  "3/5": "w-3/5",
  "4/5": "w-4/5",
  "5/5": "w-full",
  "0/6": "w-0",
  "1/6": "w-1/6",
  "2/6": "w-1/3",
  "3/6": "w-1/2",
  "4/6": "w-2/3",
  "5/6": "w-5/6",
  "6/6": "w-full",
  "0/7": "w-0",
  "1/7": "w-1/7",
  "2/7": "w-2/7",
  "3/7": "w-3/7",
  "4/7": "w-4/7",
  "5/7": "w-5/7",
  "6/7": "w-6/7",
  "7/7": "w-full",
  "0/8": "w-0",
  "1/8": "w-1/8",
  "2/8": "w-1/4",
  "3/8": "w-3/8",
  "4/8": "w-1/2",
  "5/8": "w-5/8",
  "6/8": "w-3/4",
  "7/8": "w-7/8",
  "8/8": "w-full",
};

const twelfths = ["w-0", "w-1/12", "w-2/12", "w-3/12", "w-4/12", "w-5/12", "w-6/12", "w-7/12", "w-8/12", "w-9/12", "w-10/12", "w-11/12", "w-full"] as const;

function fillFor(step: number, steps: number): string {
  const k = Math.min(steps, Math.max(0, step));
  return fillClass[`${k}/${steps}`] ?? twelfths[Math.round((k / Math.max(1, steps)) * 12)];
}

/** Width and fill changes run 250ms on ease-arc. Reduced motion jumps. */
const motion = "transition-all duration-250 ease-arc motion-reduce:transition-none";

const pill = "relative flex h-10 min-w-10 items-center justify-center gap-2 overflow-hidden rounded-full text-control leading-none font-semibold";
const badge = "relative grid size-7 shrink-0 place-items-center rounded-full text-control leading-none";

/**
 * Where a host is in a setup flow, as one pill per stage. Finished stages
 * collapse to a check on ocean, the stage in progress grows to fill the row
 * with its name and "2 of 5", and an azure fill behind it shows how far through
 * the stage the host is. Not a control: it holds no links or buttons. Put it in
 * the SiteHeader centre slot. Server component.
 */
export default function StagePills({ stages, current, step, steps, label = "Progress" }: StagePillsProps) {
  const all = current >= stages.length;
  return (
    <ol aria-label={label} className="@container flex w-full gap-2">
      {stages.map((name, index) => {
        const done = all || index < current;
        const on = !all && index === current;
        const number = index + 1;
        if (on) {
          return (
            <li key={name} aria-current="step" className={`${pill} grow basis-10 justify-start bg-azure-100 pr-3 pl-1 text-navy ${motion}`}>
              <span aria-hidden="true" className={`absolute inset-y-0 left-0 bg-azure-200 ${fillFor(step, steps)} ${motion}`} />
              <span aria-hidden="true" className={`${badge} bg-azure-600 text-paper`}>
                {number}
              </span>
              <span className="relative whitespace-nowrap">{name}</span>
              <span className="relative ml-auto font-medium whitespace-nowrap text-neutral-700 tabular-nums @max-xs:hidden">
                {step} of {steps}
              </span>
            </li>
          );
        }
        return (
          <li
            key={name}
            className={`${pill} basis-10 ${all ? "grow" : "grow-0"} ${done ? "bg-ocean-200 text-ocean-700" : "bg-neutral-100 text-neutral-600"} ${motion}`}
          >
            <span aria-hidden="true" className={badge}>
              {done ? <Check size={12} strokeWidth={3} /> : number}
            </span>
            <span className="sr-only">
              {name}, {done ? "done" : "not started"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
