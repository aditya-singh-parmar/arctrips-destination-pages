import { Star } from "lucide-react";
import { formatCount } from "../lib/format";

export type RatingStarsProps = {
  /** 0 to 5. The stars round to whole stars, the number shows one decimal. */
  value: number;
  count?: number;
  variant?: "stars" | "compact";
  size?: 16 | 20;
};

const slots = [0, 1, 2, 3, 4] as const;
const filled = "fill-warning-fill text-warning-fill";
const empty = "text-neutral-600/40";

/** A rating out of five as amber stars, the number, and the review count in parentheses. Server component. */
export default function RatingStars({ value, count, variant = "stars", size = 16 }: RatingStarsProps) {
  const whole = Math.min(5, Math.max(0, Math.round(value)));
  const name =
    count === undefined
      ? `Rated ${value.toFixed(1)} out of 5`
      : `Rated ${value.toFixed(1)} out of 5 from ${formatCount(count, "review", "reviews")}`;

  return (
    <span role="img" aria-label={name} className="inline-flex items-center gap-2">
      {variant === "compact" ? (
        <Star size={size} strokeWidth={2} aria-hidden="true" className={`shrink-0 ${filled}`} />
      ) : (
        <span aria-hidden="true" className="inline-flex items-center gap-1">
          {slots.map((i) => (
            <Star key={i} size={size} strokeWidth={2} className={i < whole ? filled : empty} />
          ))}
        </span>
      )}
      <span aria-hidden="true" className="text-control font-medium tabular-nums text-neutral-900">
        {value.toFixed(1)}
      </span>
      {count !== undefined ? (
        <span aria-hidden="true" className="text-control tabular-nums text-neutral-600">
          {`(${count.toLocaleString("en-CA")})`}
        </span>
      ) : null}
    </span>
  );
}
