import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { Skeleton } from "../feedback-and-status";
import { formatMoney } from "../lib/format";
import type { CardTone } from "./Card";

export type StatTrend = { direction: "up" | "down" | "flat"; label: string };

export type StatCardProps = {
  label: string;
  value: number;
  kind: "money" | "count";
  /** Singular and plural nouns for a count, for example ["booking", "bookings"]. */
  unit?: [one: string, many: string];
  /** One line of context under the figure, for example "June so far". */
  meta?: string;
  trend?: StatTrend;
  /** The ground. brand is the accent tile and has no border. warning is a tile that needs a decision. */
  tone?: CardTone;
  /** lead is the figure that matters most on the page (24px). normal is 20px. deduction is muted with a minus sign. */
  emphasis?: "normal" | "lead" | "deduction";
  state?: "loading" | "ready";
};

const trendIcon = { up: TrendingUp, down: TrendingDown, flat: Minus } as const;

const toneClass: Record<CardTone, string> = {
  paper: "border border-neutral-150 bg-paper",
  ocean: "bg-ocean-100",
  brand: "bg-azure-100",
  warning: "bg-warning-100",
};

const valueClass = {
  lead: "text-title-lg font-semibold text-neutral-900",
  normal: "text-title font-medium text-neutral-900",
  deduction: "text-title font-medium text-neutral-600",
} as const;

function figure(value: number, kind: "money" | "count", deduction: boolean): string {
  const text = kind === "money" ? formatMoney(value) : String(value);
  return deduction ? `−${text}` : text;
}

const frame = "flex flex-col gap-1 rounded-control p-4";

/** A single figure with its label and context, for dashboards and earnings. Server component. */
export default function StatCard({ label, value, kind, unit, meta, trend, tone = "paper", emphasis = "lead", state = "ready" }: StatCardProps) {
  if (state === "loading") {
    return (
      <div className={`${frame} ${toneClass[tone]}`} aria-busy="true">
        <span className="sr-only">Loading {label}</span>
        <div className="flex h-5 items-center">
          <Skeleton width="1/2" />
        </div>
        <div className="flex h-8 items-center">
          <Skeleton height={8} width="3/4" />
        </div>
        {meta ? (
          <div className="flex h-5 items-center">
            <Skeleton width="1/3" />
          </div>
        ) : null}
        {trend ? (
          <div className="flex h-5 items-center">
            <Skeleton width="1/2" />
          </div>
        ) : null}
      </div>
    );
  }

  const TrendIcon = trend ? trendIcon[trend.direction] : null;
  return (
    <div className={`${frame} ${toneClass[tone]}`}>
      <p className="text-control text-neutral-600">{label}</p>
      <p className={`flex items-baseline tabular-nums ${valueClass[emphasis]}`}>
        {figure(value, kind, emphasis === "deduction")}
        {kind === "count" && unit ? <span className="text-control font-normal text-neutral-600">{` ${value === 1 ? unit[0] : unit[1]}`}</span> : null}
      </p>
      {meta ? <p className="text-control tabular-nums text-neutral-600">{meta}</p> : null}
      {trend && TrendIcon ? (
        <p className="inline-flex items-center gap-1 text-control text-neutral-600">
          <TrendIcon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          {trend.label}
        </p>
      ) : null}
    </div>
  );
}
