import { Check, Lock, Minus, TriangleAlert, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "../buttons-and-links";

export type SetupStep = {
  id: string;
  label: string;
  description: string;
  done: boolean;
  href: string;
  /** The button label on the next step. Defaults to the step label. */
  cta?: string;
  /** Names what has to be finished first. The step shows a lock and no button. */
  blockedBy?: string;
  /** Sections only. The group heading the step sits under, in first-seen order. */
  group?: string;
  /** Sections only. One line under the label saying what is filled in ("Cabin", "7 photos"). */
  summary?: string;
  /** Sections only. Marks a step that needs the host's attention. Wins over done. */
  attention?: boolean;
  /** Sections only. The step is listed but not counted: it stays out of "N of M complete" and the bar, and its mark is `icon` on a neutral disc instead of a check or an empty ring. For a section that is not part of finishing the listing, such as co-hosts. */
  optional?: boolean;
  /** Sections only. The icon in the mark of an `optional` step. Default Minus. */
  icon?: LucideIcon;
};

export type SetupChecklistProps = {
  title?: string;
  steps: SetupStep[];
  /** list is the getting set up card. nav is the section rail of an editor. sections is the grouped editor rail with a summary and a mark per row. */
  variant?: "list" | "nav" | "sections";
  /** Nav and sections. The id of the section being edited. */
  selectedId?: string;
  /** Nav and sections. Makes each item a button that selects a section. Without it each item links to its href. */
  onSelect?: (id: string) => void;
  /** Nav only. `default` rows are 44px tall. `roomy` rows are 64px, for a list that fills a phone screen. */
  density?: "default" | "roomy";
};

/** Fill widths in 10 percent steps, indexed by tenths done. Static, so Tailwind sees every class. */
const fillClass = ["w-0", "w-1/10", "w-2/10", "w-3/10", "w-4/10", "w-5/10", "w-6/10", "w-7/10", "w-8/10", "w-9/10", "w-full"] as const;

function Bar({ value, label, valueText, tone = "azure" }: { value: number; label: string; valueText: string; tone?: "azure" | "ocean" }) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={valueText}
      className="h-1 w-full overflow-hidden rounded-full bg-neutral-100"
    >
      <div className={`h-full rounded-full ${tone === "ocean" ? "bg-ocean-600" : "bg-azure-600"} transition-all duration-300 ease-arc ${fillClass[Math.round(pct / 10)]}`} />
    </div>
  );
}

function Marker({ kind }: { kind: "done" | "next" | "blocked" | "open" }) {
  if (kind === "done") {
    return (
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-azure-600 text-paper">
        <Check size={16} strokeWidth={2} aria-hidden="true" />
      </span>
    );
  }
  if (kind === "next") return <span aria-hidden="true" className="size-6 shrink-0 rounded-full border-2 border-azure-600" />;
  return (
    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full border border-neutral-150 text-neutral-600">
      {kind === "blocked" ? <Lock size={12} strokeWidth={2} /> : null}
    </span>
  );
}

/**
 * The steps to finish before a listing goes live, with progress. The steps
 * come from data: this component decides none of them. Only the next open
 * step carries a button. The nav variant is the section rail of an editor.
 * Server component, except when nav gets onSelect.
 */
export default function SetupChecklist({ title = "Finish your listing", steps, variant = "list", selectedId, onSelect, density = "default" }: SetupChecklistProps) {
  const counted = steps.filter((s) => !s.optional);
  const total = counted.length;
  const doneCount = counted.filter((s) => s.done).length;
  const complete = total > 0 && doneCount === total;
  const value = total === 0 ? 0 : (doneCount / total) * 100;
  const nextId = steps.find((s) => !s.done && !s.blockedBy)?.id;

  if (variant === "sections") {
    const summary = `${doneCount} of ${total} complete`;
    const groups: { name: string; steps: SetupStep[] }[] = [];
    for (const step of steps) {
      const name = step.group ?? "";
      const g = groups.find((x) => x.name === name);
      if (g) g.steps.push(step);
      else groups.push({ name, steps: [step] });
    }
    return (
      <nav aria-label={title} className="flex w-full flex-col gap-3">
        <div className="flex flex-col gap-2 px-3 pb-2">
          <div className="flex items-baseline justify-between gap-2 text-control">
            <span className="font-medium text-navy">{title}</span>
            <span className="tabular-nums text-neutral-600">{summary}</span>
          </div>
          <Bar value={value} label={title} valueText={summary} tone="ocean" />
        </div>
        {groups.map((g) => (
          <div key={g.name} className="flex flex-col">
            {g.name ? <p className="px-3 pb-1 text-control font-medium text-neutral-600">{g.name}</p> : null}
            <ul className="flex flex-col">
              {g.steps.map((step) => {
                const selected = step.id === selectedId;
                const state = step.optional ? "optional" : step.attention ? "attention" : step.done ? "done" : "todo";
                const word = state === "done" ? "complete" : state === "attention" ? "needs your attention" : state === "optional" ? "optional" : "not complete";
                const OptionalIcon = step.icon ?? Minus;
                const cls = `grid min-h-14 w-full grid-cols-[1.5rem_minmax(0,1fr)] items-center gap-x-3 rounded-control px-3 py-2 text-left transition-colors duration-150 ease-arc ${
                  selected ? "bg-azure-100" : "hover:bg-neutral-50"
                }`;
                const mark =
                  state === "optional" ? (
                    <span className={`flex size-6 items-center justify-center rounded-full text-neutral-700 ${selected ? "bg-paper" : "bg-neutral-100"}`}>
                      <OptionalIcon size={14} strokeWidth={2} aria-hidden="true" />
                    </span>
                  ) : state === "done" ? (
                    <span className={`flex size-6 items-center justify-center rounded-full text-ocean-700 ${selected ? "bg-paper" : "bg-ocean-100"}`}>
                      <Check size={14} strokeWidth={2} aria-hidden="true" />
                    </span>
                  ) : state === "attention" ? (
                    <span className="flex size-6 items-center justify-center rounded-full bg-warning-100 text-warning-700">
                      <TriangleAlert size={14} strokeWidth={2} aria-hidden="true" />
                    </span>
                  ) : (
                    <span aria-hidden="true" className={`size-6 rounded-full border-2 ${selected ? "border-azure-400" : "border-neutral-300"}`} />
                  );
                const inner = (
                  <>
                    {mark}
                    <span className="flex min-w-0 flex-col text-control">
                      <span className={`font-medium ${selected ? "text-azure-800" : "text-neutral-900"}`}>{step.label}</span>
                      {step.summary ? <span className={`truncate ${selected ? "text-azure-700" : "text-neutral-600"}`}>{step.summary}</span> : null}
                      <span className="sr-only">, {word}</span>
                    </span>
                  </>
                );
                return (
                  <li key={step.id}>
                    {onSelect ? (
                      <button type="button" className={cls} aria-current={selected ? "page" : undefined} onClick={() => onSelect(step.id)}>
                        {inner}
                      </button>
                    ) : (
                      <Link href={step.href} className={cls} aria-current={selected ? "page" : undefined}>
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    );
  }

  if (variant === "nav") {
    const summary = complete ? `All ${total} sections complete` : `${doneCount} of ${total} sections complete`;
    return (
      <nav aria-label={title} className="flex w-full flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-control font-medium tabular-nums text-neutral-900">{summary}</p>
          <Bar value={value} label={title} valueText={summary} />
        </div>
        <ul className="flex flex-col gap-1">
          {steps.map((step) => {
            const selected = step.id === selectedId;
            const cls = `flex ${density === "roomy" ? "min-h-16" : "min-h-11"} w-full items-center justify-between gap-3 rounded-control border px-3 py-2 text-left text-control font-medium transition-colors duration-200 ease-arc ${
              selected ? "border-azure-600 bg-azure-100 text-azure-800" : "border-neutral-150 text-neutral-900 hover:bg-azure-100"
            }`;
            const inner = (
              <>
                <span>{step.label}</span>
                {step.done ? (
                  <>
                    <Check size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                    <span className="sr-only">Complete</span>
                  </>
                ) : null}
              </>
            );
            return (
              <li key={step.id}>
                {onSelect ? (
                  <button type="button" className={cls} aria-current={selected ? "page" : undefined} onClick={() => onSelect(step.id)}>
                    {inner}
                  </button>
                ) : (
                  <Link href={step.href} className={cls} aria-current={selected ? "page" : undefined}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <section aria-label={title} className="flex w-full flex-col gap-4 rounded-card p-4 ring-1 ring-neutral-900/10">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-subtitle font-semibold text-neutral-900">{title}</h3>
          <p className="text-control tabular-nums text-neutral-600">{complete ? "All steps done" : `${doneCount} of ${total} done`}</p>
        </div>
        <Bar value={value} label={title} valueText={complete ? "All steps done" : `${doneCount} of ${total} done`} />
      </div>
      {complete ? <p className="text-subtitle font-semibold text-neutral-900">Your listing is ready to publish.</p> : null}
      <ol className="flex flex-col divide-y divide-neutral-150">
        {steps.map((step) => {
          const kind = step.done ? "done" : step.blockedBy ? "blocked" : step.id === nextId ? "next" : "open";
          return (
            <li key={step.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
              <span className="flex min-h-7 shrink-0 items-center">
                <Marker kind={kind} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className={`text-body ${step.done ? "text-neutral-600 line-through" : "font-medium text-neutral-900"}`}>
                  <span className="sr-only">{step.done ? "Done: " : kind === "blocked" ? "Locked: " : "To do: "}</span>
                  {step.label}
                </p>
                {step.done ? null : <p className="text-control text-neutral-600">{step.blockedBy ? `Finish ${step.blockedBy} first.` : step.description}</p>}
                {kind === "next" ? (
                  <div className="pt-2">
                    <Button href={step.href}>{step.cta ?? step.label}</Button>
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
