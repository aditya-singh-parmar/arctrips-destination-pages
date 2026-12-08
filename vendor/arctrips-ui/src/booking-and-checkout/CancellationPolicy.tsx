import { ShieldCheck } from "lucide-react";
import { Button } from "../buttons-and-links";
import { Caption } from "../typography";
import { formatDate, formatDateRange } from "../lib/format";

export type CancellationRule = {
  /** ISO date. The rule applies up to and including this day. */
  until?: string;
  /** ISO date. The rule applies from this day. */
  from?: string;
  /** What the guest gets, in the host's words. */
  outcome: string;
};

export type CancellationPolicyProps = {
  title?: string;
  rules: CancellationRule[];
  note?: string;
  variant?: "full" | "summary";
  /** Where the full policy lives. The summary links to it. */
  href?: string;
  /** Summary only. assured is the ocean-100 plate that promises a refund. neutral is for terms with no free cancellation. */
  tone?: "assured" | "neutral";
};

/** "Before 7 Jun", "7 to 13 Jun" or "From 14 Jun". */
function whenLabel(rule: CancellationRule): string {
  if (rule.from && rule.until) return formatDateRange(rule.from, rule.until);
  if (rule.until) return `Before ${formatDate(rule.until)}`;
  if (rule.from) return `From ${formatDate(rule.from)}`;
  return "Any time";
}

/** "Full refund before 7 Jun." */
function sentence(rule: CancellationRule): string {
  if (rule.from && rule.until) return `${rule.outcome}, ${formatDateRange(rule.from, rule.until)}.`;
  if (rule.until) return `${rule.outcome} before ${formatDate(rule.until)}.`;
  if (rule.from) return `${rule.outcome} from ${formatDate(rule.from)}.`;
  return `${rule.outcome}.`;
}

const plate = {
  assured: { box: "bg-ocean-100 text-ocean-800", icon: "text-ocean-800" },
  neutral: { box: "bg-neutral-50 text-neutral-800", icon: "text-neutral-600" },
} as const;

/**
 * The refund terms for a booking as dated steps. It renders the rules it is
 * given and holds no percentages, day counts or policy names of its own.
 * The summary sits on an ocean-100 plate with a shield mark, so it reads as
 * reassurance next to a price; the neutral tone drops the promise. Server component.
 */
export default function CancellationPolicy({ title = "Cancellation policy", rules, note, variant = "full", href, tone = "assured" }: CancellationPolicyProps) {
  if (variant === "summary") {
    const p = plate[tone];
    return (
      <div className={["flex gap-2 rounded-control p-3", p.box].join(" ")}>
        <span className={["flex h-5 shrink-0 items-center", p.icon].join(" ")}>
          <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          {rules[0] ? <p className="text-control font-medium">{sentence(rules[0])}</p> : null}
          {note ? <p className="text-control">{note}</p> : null}
          {href ? (
            <div className="-ml-3">
              <Button variant="ghost" size="sm" href={href}>
                Read the full policy
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-body font-semibold text-neutral-900">{title}</h3>
      <ol className="flex flex-col gap-4">
        {rules.map((rule, index) => (
          <li key={`${whenLabel(rule)}-${index}`} className="grid gap-1 border-t border-neutral-150 pt-4 first:border-t-0 first:pt-0 md:grid-cols-3 md:gap-4">
            <p className="text-control font-semibold tabular-nums text-neutral-900">{whenLabel(rule)}</p>
            <p className="text-body text-neutral-800 md:col-span-2">{rule.outcome}</p>
          </li>
        ))}
      </ol>
      {note ? <Caption>{note}</Caption> : null}
      {href ? (
        <div className="-ml-3">
          <Button variant="ghost" size="sm" href={href}>
            Read the full policy
          </Button>
        </div>
      ) : null}
    </div>
  );
}
