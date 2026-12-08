import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";
import { Caption } from "../typography";
import NavAnchor from "./NavAnchor";

export type PaginationProps = {
  /** The current page, starting at 1. */
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
  /** Built by the caller, for example "Showing 49 to 60 of 86 stays". */
  summary?: string;
  /** The accessible name of the navigation. Default "Pagination". */
  label?: string;
};

const stepBase = "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-3 text-control font-medium transition-colors duration-150 ease-arc";
const stepRest = "text-neutral-900 hover:bg-azure-100 hover:text-azure-800 active:bg-azure-200";
const stepDisabled = "pointer-events-none text-neutral-900 opacity-50";

const pageLink = "inline-flex size-tap items-center justify-center rounded-full border text-control font-medium tabular-nums transition-colors duration-150 ease-arc";
const pageRest = "border-transparent text-neutral-900 hover:bg-azure-100 hover:text-azure-800 active:bg-azure-200";
const pageCurrent = "border-neutral-150 bg-paper text-neutral-900";

/** First, last, the current page and one either side, with a marker where pages are skipped. */
function windowOf(page: number, pageCount: number): (number | "gap")[] {
  const wanted = new Set([1, pageCount, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pageCount));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    const before = sorted[i - 1];
    if (before !== undefined && n - before === 2) out.push(before + 1);
    else if (before !== undefined && n - before > 2) out.push("gap");
    out.push(n);
  });
  return out;
}

/**
 * Moves through pages of results. Use it under long lists and tables, not for
 * steps in a flow. Previous and Next are ghost pills that show their words from
 * 640px up; the current page is an outline pill. Below md it shows
 * "Page 5 of 12" between them. Server component.
 */
export default function Pagination({ page, pageCount, hrefFor, summary, label = "Pagination" }: PaginationProps) {
  const first = page <= 1;
  const lastPage = page >= pageCount;
  return (
    <nav aria-label={label} className="flex items-center justify-center gap-4 md:justify-between">
      {summary ? (
        <div className="hidden md:block">
          <Caption tabular>{summary}</Caption>
        </div>
      ) : null}
      <ul className="flex items-center gap-2">
        <li>
          {first ? (
            <span aria-disabled="true" className={`${stepBase} ${stepDisabled}`}>
              <ChevronLeft aria-hidden="true" size={16} strokeWidth={2} />
              <span className="sr-only sm:not-sr-only">Previous<span className="sr-only"> page</span></span>
            </span>
          ) : (
            <NavAnchor href={hrefFor(page - 1)} className={`${stepBase} ${stepRest}`}>
              <ChevronLeft aria-hidden="true" size={16} strokeWidth={2} />
              <span className="sr-only sm:not-sr-only">Previous<span className="sr-only"> page</span></span>
            </NavAnchor>
          )}
        </li>
        {windowOf(page, pageCount).map((entry, index) =>
          entry === "gap" ? (
            <li key={`gap-${index}`} className="hidden size-tap items-center justify-center text-neutral-600 md:flex">
              <Ellipsis aria-hidden="true" size={16} strokeWidth={2} />
            </li>
          ) : (
            <li key={entry} className="hidden md:block">
              <NavAnchor
                href={hrefFor(entry)}
                ariaLabel={`Page ${entry}`}
                current={entry === page ? "page" : undefined}
                className={`${pageLink} ${entry === page ? pageCurrent : pageRest}`}
              >
                {entry}
              </NavAnchor>
            </li>
          ),
        )}
        <li className="px-2 text-control font-medium tabular-nums text-neutral-900 md:hidden">
          Page {page} of {pageCount}
        </li>
        <li>
          {lastPage ? (
            <span aria-disabled="true" className={`${stepBase} ${stepDisabled}`}>
              <span className="sr-only sm:not-sr-only">Next<span className="sr-only"> page</span></span>
              <ChevronRight aria-hidden="true" size={16} strokeWidth={2} />
            </span>
          ) : (
            <NavAnchor href={hrefFor(page + 1)} className={`${stepBase} ${stepRest}`}>
              <span className="sr-only sm:not-sr-only">Next<span className="sr-only"> page</span></span>
              <ChevronRight aria-hidden="true" size={16} strokeWidth={2} />
            </NavAnchor>
          )}
        </li>
      </ul>
    </nav>
  );
}
