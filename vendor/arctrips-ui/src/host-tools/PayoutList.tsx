import { ArrowRight, CircleX } from "lucide-react";
import Link from "next/link";
import { ArrowLink } from "../buttons-and-links";
import { DataTable } from "../data-display";
import { Badge, EmptyState, Skeleton, StatusBadge, payoutStatusMeta } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { formatCount, formatDate, formatMoneyCents, formatMoneyCode } from "../lib/format";
import type { Payout } from "../lib/types";

export type PayoutGroup = { heading: string; payouts: Payout[] };

export type PayoutListProps = {
  /** Shown in the order you pass them. Pass them newest first. Ignored when groups is set. */
  payouts: Payout[];
  /** rows are link rows with the destination and notes. table is the dense ledger. */
  layout?: "rows" | "table";
  /** Rows only. Named groups such as Next payout, Also scheduled and History. */
  groups?: PayoutGroup[];
  state?: DataState;
  onRetry?: () => void;
  /** Makes each row a link, or adds a View link column to the table. */
  detailHref?: (payout: Payout) => string;
};

const emptyCopy = { title: "No payouts yet", body: "When a payout is scheduled, it shows here with its date and amount." };
const errorCopy = { title: "Payouts did not load", body: "Nothing was lost. Your payouts are unaffected." };

function PayoutRow({ payout, href }: { payout: Payout; href?: string }) {
  const failed = payout.note?.tone === "error";
  const inner = (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-body font-medium tabular-nums text-neutral-900">{formatDate(payout.date)}</p>
          {failed ? (
            <Badge tone="error" icon={CircleX}>
              Failed
            </Badge>
          ) : (
            <StatusBadge meta={payoutStatusMeta[payout.status]} />
          )}
        </div>
        <p className="text-control text-neutral-600">
          {payout.destinationLabel ? `${payout.destinationLabel}, ` : ""}
          {formatCount(payout.bookings, "booking", "bookings")}
        </p>
        {payout.note ? <p className={`text-control ${payout.note.tone === "error" ? "text-error-700" : "text-warning-700"}`}>{payout.note.text}</p> : null}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <p className="text-body font-semibold tabular-nums text-neutral-900">{formatMoneyCents(payout.amount)}</p>
        {href ? <ArrowRight size={16} strokeWidth={2} aria-hidden="true" className="text-neutral-600 transition-transform duration-200 ease-arc motion-safe:group-hover:translate-x-1" /> : null}
      </div>
    </>
  );
  const cls = "group flex min-h-11 items-center justify-between gap-4 rounded-card border border-neutral-150 bg-paper p-4";
  return (
    <li>
      {href ? (
        <Link href={href} className={`${cls} transition-colors duration-200 ease-arc hover:bg-azure-100`}>
          {inner}
          <span className="sr-only"> View payout on {formatDate(payout.date)}</span>
        </Link>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </li>
  );
}

function RowSkeleton() {
  return (
    <li className="flex min-h-11 items-center justify-between gap-4 rounded-card border border-neutral-150 p-4" aria-hidden="true">
      <div className="flex w-1/2 flex-col gap-2">
        <Skeleton width="1/2" />
        <Skeleton width="3/4" />
      </div>
      <div className="w-1/4">
        <Skeleton />
      </div>
    </li>
  );
}

/**
 * The host's payouts. Rows show the date, a status, where the money goes (last
 * four digits only), a note when part of it is held or it failed, and the
 * amount with cents. Never a full account number. Server component.
 */
export default function PayoutList({ payouts, layout = "rows", groups, state = "ready", onRetry, detailHref }: PayoutListProps) {
  if (layout === "table") {
    const columns = [
      { key: "date", header: "Date", render: (p: Payout) => <span className="whitespace-nowrap tabular-nums">{formatDate(p.date)}</span> },
      { key: "amount", header: "Amount", align: "end" as const, render: (p: Payout) => <span className="whitespace-nowrap tabular-nums">{formatMoneyCode(p.amount)}</span> },
      {
        key: "bookings",
        header: "Bookings",
        hideBelow: "md" as const,
        render: (p: Payout) => <span className="tabular-nums">{formatCount(p.bookings, "booking", "bookings")}</span>,
      },
      { key: "status", header: "Status", render: (p: Payout) => <StatusBadge meta={payoutStatusMeta[p.status]} /> },
      ...(detailHref
        ? [
            {
              key: "detail",
              header: "Details",
              render: (p: Payout) => (
                <ArrowLink href={detailHref(p)} size="sm">
                  View
                  <span className="sr-only"> payout on {formatDate(p.date)}</span>
                </ArrowLink>
              ),
            },
          ]
        : []),
    ];
    return (
      <DataTable<Payout>
        caption="Payouts"
        columns={columns}
        rows={payouts}
        rowKey={(p) => p.id}
        state={state}
        onRetry={onRetry}
        empty={emptyCopy}
        error={errorCopy}
      />
    );
  }

  if (state === "loading") {
    return (
      <div aria-busy="true">
        <span className="sr-only">Loading payouts</span>
        <ul className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <RowSkeleton key={i} />
          ))}
        </ul>
      </div>
    );
  }
  if (state === "error") return <EmptyState tone="error" title={errorCopy.title} body={errorCopy.body} onRetry={onRetry} />;

  const sets: PayoutGroup[] = groups ?? [{ heading: "", payouts }];
  const total = sets.reduce((n, g) => n + g.payouts.length, 0);
  if (state === "empty" || total === 0) return <EmptyState title={emptyCopy.title} body={emptyCopy.body} />;

  return (
    <div className="flex flex-col gap-12">
      {sets.map((group) => (
        <section key={group.heading || "payouts"} aria-label={group.heading || "Payouts"} className="flex flex-col gap-3">
          {group.heading ? <h3 className="text-subtitle font-semibold text-neutral-900">{group.heading}</h3> : null}
          <ul className="flex flex-col gap-3">
            {group.payouts.map((p) => (
              <PayoutRow key={p.id} payout={p} href={detailHref?.(p)} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
