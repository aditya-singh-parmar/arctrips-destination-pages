import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { EmptyState, Skeleton, type DataState } from "../feedback-and-status";

export type DataTableSort = { key: string; direction: "ascending" | "descending" };

export type DataTableColumn<T> = {
  key: string;
  header: string;
  align?: "start" | "end";
  render: (row: T) => ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: T) => string | number;
  /** Hides the column below this breakpoint. */
  hideBelow?: "md" | "lg";
};

export type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Names the table for assistive tech. */
  caption: string;
  captionVisible?: boolean;
  state?: DataState;
  empty: { title: string; body: string; action?: ReactNode };
  error: { title: string; body: string };
  onRetry?: () => void;
  sort?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  /** A totals row under the body, keyed by column key. Columns left out stay empty. Weight 500 on a muted band. */
  footer?: Partial<Record<string, ReactNode>>;
  /** `card` is the default: a ringed panel with 16px padding and compact rows. `plain` is a hairline box with 14px corners with no padding, a neutral-50 head row in regular weight, and 16px by 24px cells (16px by 16px below 640px) in navy at weight 500, for a short reference table inside a form. */
  variant?: "card" | "plain";
};

const hideClass = { md: "hidden md:table-cell", lg: "hidden lg:table-cell" } as const;
const skeletonRows = [0, 1, 2, 3, 4] as const;

function sortedRows<T>(rows: T[], columns: DataTableColumn<T>[], sort?: DataTableSort): T[] {
  const column = sort ? columns.find((c) => c.key === sort.key) : undefined;
  if (!sort || !column?.sortValue) return rows;
  const value = column.sortValue;
  const factor = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (typeof x === "number" && typeof y === "number") return (x - y) * factor;
    return String(x).localeCompare(String(y), "en-CA") * factor;
  });
}

/** A table of records with optional sorting and the four data states. Server-compatible: no hooks, sorting is controlled by the caller. */
export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  captionVisible = false,
  state = "ready",
  empty,
  error,
  onRetry,
  sort,
  onSortChange,
  footer,
  variant = "card",
}: DataTableProps<T>) {
  const plain = variant === "plain";
  const frame = `relative min-w-0 overflow-x-auto rounded-card bg-paper ring-1 ring-neutral-900/10 ${plain ? "" : "p-4"}`;
  const headCell = plain ? "px-4 py-2 font-normal text-neutral-600 sm:px-6" : "h-10 px-2 font-medium text-neutral-900";
  const bodyCell = plain ? "px-4 py-4 align-top font-medium text-navy sm:px-6" : "p-2 align-middle text-neutral-900";
  const rowRule = plain ? "border-t border-neutral-150" : "border-b border-neutral-150 last:border-b-0";

  if (state === "empty" || state === "error") {
    return (
      <div role="region" tabIndex={0} aria-label={caption} className={`${frame} ${plain ? "p-4" : ""}`}>
        {state === "empty" ? (
          <EmptyState size="sm" title={empty.title} body={empty.body} action={empty.action} />
        ) : (
          <EmptyState size="sm" tone="error" title={error.title} body={error.body} onRetry={onRetry} />
        )}
      </div>
    );
  }

  const loading = state === "loading";
  const ordered = loading ? [] : sortedRows(rows, columns, sort);

  return (
    <div role="region" tabIndex={0} aria-label={caption} aria-busy={loading || undefined} className={frame}>
      {loading ? <span className="sr-only">Loading {caption}</span> : null}
      <table className="w-full border-collapse text-control">
        <caption className={captionVisible ? "px-2 pb-2 text-start text-control font-medium text-neutral-900" : "sr-only"}>{caption}</caption>
        <thead>
          <tr className={plain ? "bg-neutral-50" : "border-b border-neutral-150"}>
            {columns.map((c) => {
              const active = sort?.key === c.key ? sort.direction : undefined;
              const canSort = Boolean(c.sortValue) && Boolean(onSortChange);
              const SortIcon = active === "ascending" ? ArrowUp : active === "descending" ? ArrowDown : ArrowUpDown;
              const next: DataTableSort = { key: c.key, direction: active === "ascending" ? "descending" : "ascending" };
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={c.sortValue ? (active ?? "none") : undefined}
                  className={[
                    `${headCell} whitespace-nowrap`,
                    c.align === "end" ? "text-end" : "text-start",
                    c.hideBelow ? hideClass[c.hideBelow] : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {canSort ? (
                    <button
                      type="button"
                      onClick={() => onSortChange?.(next)}
                      className={`inline-flex min-h-tap items-center gap-1 font-medium transition-colors duration-150 ease-arc hover:text-azure-700 md:min-h-0 ${active ? "text-azure-600" : "text-neutral-900"}`}
                    >
                      {c.header}
                      <SortIcon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading
            ? skeletonRows.map((i) => (
                <tr key={i} aria-hidden="true" className={rowRule}>
                  {columns.map((c) => (
                    <td key={c.key} className={[plain ? "px-4 py-4 sm:px-6" : "p-2 align-middle", c.hideBelow ? hideClass[c.hideBelow] : ""].filter(Boolean).join(" ")}>
                      <div className="flex h-6 items-center">
                        <Skeleton width="3/4" />
                      </div>
                    </td>
                  ))}
                </tr>
              ))
            : ordered.map((row) => (
                <tr key={rowKey(row)} className={`${rowRule} transition-colors duration-150 ease-arc hover:bg-neutral-50/50`}>
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={[
                        `${bodyCell} tabular-nums`,
                        c.align === "end" ? "text-end" : "",
                        c.hideBelow ? hideClass[c.hideBelow] : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
        {footer && !loading ? (
          <tfoot>
            <tr className="border-t border-neutral-150 bg-neutral-50/50 font-medium">
              {columns.map((c) => (
                <td key={c.key} className={[`${bodyCell} tabular-nums`, c.align === "end" ? "text-end" : "", c.hideBelow ? hideClass[c.hideBelow] : ""].filter(Boolean).join(" ")}>
                  {footer[c.key] ?? null}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
