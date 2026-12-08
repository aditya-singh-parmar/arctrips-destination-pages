import { Star } from "lucide-react";
import Icon from "../foundations/Icon";
import { formatCount } from "../lib/format";

export type StarRating = 1 | 2 | 3 | 4 | 5;

export type RatingBreakdownProps = {
  /** How many reviews gave each rating. */
  counts: Readonly<Record<StarRating, number>>;
  /** The ratings that are on. Their rows turn azure. */
  selected?: readonly StarRating[];
  /** Hands the tapped rating to the caller, which adds it to or removes it from `selected`. */
  onToggle?: (stars: StarRating) => void;
  /** Names the group, for example "Filter reviews by rating". */
  label: string;
};

const order: readonly StarRating[] = [5, 4, 3, 2, 1];

/** Bar widths in 5 percent steps, indexed by share / 5. Static, so Tailwind sees every class. */
const fillClass = [
  "w-0", "w-1/20", "w-2/20", "w-3/20", "w-4/20", "w-5/20", "w-6/20", "w-7/20", "w-8/20", "w-9/20", "w-10/20",
  "w-11/20", "w-12/20", "w-13/20", "w-14/20", "w-15/20", "w-16/20", "w-17/20", "w-18/20", "w-19/20", "w-full",
] as const;

/**
 * The spread of ratings as five rows, five stars first. Each row is a toggle:
 * the rating, a 12px filled star, a 4px bar and the count. A row with no
 * reviews is disabled. Rows are 32px tall, 44px below 1024px. The bar is drawn
 * to the nearest 5 percent. Server-compatible: the handler must come from a
 * client parent.
 */
export default function RatingBreakdown({ counts, selected = [], onToggle, label }: RatingBreakdownProps) {
  const total = order.reduce((sum, n) => sum + counts[n], 0);
  return (
    <div role="group" aria-label={label} className="flex flex-col">
      {order.map((n) => {
        const count = counts[n];
        const on = selected.includes(n);
        const share = total === 0 ? 0 : Math.round(((count / total) * 100) / 5);
        return (
          <button
            key={n}
            type="button"
            aria-pressed={on}
            disabled={count === 0}
            onClick={() => onToggle?.(n)}
            aria-label={`${n === 1 ? "1 star" : `${n} stars`}, ${formatCount(count, "review", "reviews")}`}
            className="group flex min-h-11 w-full items-center gap-3 rounded-control text-left text-control font-semibold text-neutral-600 transition-colors duration-150 ease-arc disabled:cursor-default disabled:text-hint lg:min-h-8"
          >
            <span className={`inline-flex w-9 shrink-0 items-center gap-1 ${on ? "text-azure-800" : "text-heading"}`}>
              {n}
              <Icon icon={Star} size={12} filled />
            </span>
            <span aria-hidden="true" className="block h-1 flex-1 overflow-hidden rounded-full bg-neutral-150 transition-colors duration-150 ease-arc group-enabled:group-hover:bg-neutral-200">
              <span className={`block h-full rounded-full ${fillClass[share]} ${on ? "bg-azure-600" : "bg-navy"}`} />
            </span>
            <span className="w-7 shrink-0 text-right tabular-nums">{count}</span>
          </button>
        );
      })}
    </div>
  );
}
