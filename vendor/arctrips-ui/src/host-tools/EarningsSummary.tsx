import { EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { Grid } from "../layout-and-surfaces";
import { Caption, Heading } from "../typography";
import { formatMoneyCents, formatMonth, formatMonthShort } from "../lib/format";

export type EarningsFigure = {
  label: string;
  amount: number;
  /** lead is the 24px figure. normal is 20px. deduction is 20px, muted, with a minus sign. */
  emphasis?: "normal" | "lead" | "deduction";
  /** accent is the azure tile for the other side of the transaction, ocean marks what the host keeps. */
  tone?: "default" | "accent" | "ocean";
  hint?: string;
};

export type EarningsMonth = {
  /** ISO first day of the month. */
  month: string;
  amount: number;
};

export type EarningsSummaryProps = {
  totals: { paidThisYear: number; upcoming: number; held: number };
  /** Replaces the three figures built from totals, for example to add what guests paid and a commission line. */
  figures?: EarningsFigure[];
  /** Up to six months, oldest first. */
  months: EarningsMonth[];
  state?: DataState;
  onRetry?: () => void;
};

/** Bar heights in twelfths of the chart area, indexed 0 to 11. Static, so Tailwind sees every class. */
const barHeight = ["h-1/12", "h-2/12", "h-3/12", "h-4/12", "h-5/12", "h-6/12", "h-7/12", "h-8/12", "h-9/12", "h-10/12", "h-11/12", "h-full"] as const;

const chartRow = "flex gap-3 md:gap-6";

const tileTone = {
  default: { ground: "bg-paper border-neutral-150", text: "text-neutral-900", label: "text-neutral-600" },
  accent: { ground: "bg-azure-100 border-azure-100", text: "text-azure-800", label: "text-azure-800" },
  ocean: { ground: "bg-ocean-100 border-ocean-100", text: "text-ocean-800", label: "text-ocean-800" },
} as const;

const valueClass = { lead: "text-title-lg font-semibold", normal: "text-title font-medium", deduction: "text-title font-medium" } as const;

/**
 * One money figure on a small tile: the label steps back, the amount shows
 * cents and no currency code. The lead figure is larger, a deduction is muted
 * with a real minus sign. The unit is stated once, in the page lede.
 */
function Figure({ label, amount, emphasis = "normal", tone = "default", hint }: EarningsFigure) {
  const t = tileTone[tone];
  const deduction = emphasis === "deduction";
  return (
    <div className={`flex flex-col gap-1 rounded-control border p-4 ${t.ground}`}>
      <p className={`text-control ${t.label}`}>{label}</p>
      <p className={`tabular-nums ${valueClass[emphasis]} ${deduction ? "text-neutral-600" : t.text}`}>
        {deduction ? "\u2212" : ""}
        {formatMoneyCents(amount)}
      </p>
      {hint ? <p className={`text-control ${t.label}`}>{hint}</p> : null}
    </div>
  );
}

function FigureSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-control border border-neutral-150 p-4" aria-hidden="true">
      <Skeleton width="1/2" />
      <Skeleton width="3/4" height={8} />
    </div>
  );
}

function heightFor(amount: number, largest: number): string {
  const twelfths = Math.min(12, Math.max(1, Math.ceil((amount / largest) * 12)));
  return barHeight[twelfths - 1];
}

/**
 * The host's money at a glance: paid out, upcoming, on hold and the last six
 * months. The figures sit on small tiles with cents, and the year's payout
 * takes an ocean tint. Bars carry the month and, from 768px, the amount underneath; a hidden table carries them
 * for assistive tech. Server component.
 */
export default function EarningsSummary({ totals, figures, months, state = "ready", onRetry }: EarningsSummaryProps) {
  if (state === "empty") {
    return <EmptyState title="No earnings yet" body="When a guest completes a booking, your earnings show here." />;
  }
  if (state === "error") {
    return <EmptyState tone="error" title="Earnings did not load" body="Nothing was lost. Your payouts are unaffected." onRetry={onRetry} />;
  }

  const loading = state === "loading";
  const shownFigures: EarningsFigure[] = figures ?? [
    { label: "Paid out this year", amount: totals.paidThisYear, emphasis: "lead", tone: "ocean" },
    { label: "Upcoming", amount: totals.upcoming },
    { label: "On hold", amount: totals.held },
  ];
  const shown = months.slice(0, 6);
  const largest = Math.max(1, ...shown.map((m) => m.amount));

  return (
    <div className="flex w-full flex-col gap-6" aria-busy={loading ? true : undefined}>
      {loading ? <span className="sr-only">Loading earnings</span> : null}
      <Grid cols={{ base: 1, md: shownFigures.length === 4 ? 4 : 3 }} gap={4}>
        {loading
          ? shownFigures.map((f) => <FigureSkeleton key={f.label} />)
          : shownFigures.map((f) => <Figure key={f.label} {...f} />)}
      </Grid>
      <div className="rounded-card p-6 ring-1 ring-neutral-900/10">
        <figure className="flex flex-col gap-6">
          <Heading level={3}>Last six months</Heading>
          {loading ? (
            <div className="flex flex-col gap-2" aria-hidden="true">
              <div className={`${chartRow} h-24 items-end`}>
                {[8, 12, 12, 16, 16, 24].map((h, i) => (
                  <div key={i} className="flex-1 self-end">
                    <Skeleton shape="block" height={h as 8 | 12 | 16 | 24} />
                  </div>
                ))}
              </div>
              <div className={chartRow}>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex flex-1 justify-center">
                    <Skeleton width="1/2" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div aria-hidden="true" className="flex flex-col gap-2">
                <div className={`${chartRow} h-24 items-end`}>
                  {shown.map((m) =>
                    m.amount > 0 ? (
                      <div key={m.month} className={`flex-1 rounded-t-control bg-navy ${heightFor(m.amount, largest)}`} />
                    ) : (
                      <div key={m.month} className="h-px flex-1 bg-neutral-300" />
                    ),
                  )}
                </div>
                <div className={chartRow}>
                  {shown.map((m) => (
                    <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                      <Caption as="span">{formatMonthShort(m.month)}</Caption>
                      <span className="hidden text-control-sm font-bold tabular-nums text-neutral-900 md:block">{m.amount > 0 ? formatMoneyCents(m.amount) : "None"}</span>
                    </div>
                  ))}
                </div>
              </div>
              <table className="sr-only">
                <caption>Earnings by month</caption>
                <thead>
                  <tr>
                    <th scope="col">Month</th>
                    <th scope="col">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((m) => (
                    <tr key={m.month}>
                      <th scope="row">{formatMonth(m.month)}</th>
                      <td>{formatMoneyCents(m.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </figure>
      </div>
    </div>
  );
}
