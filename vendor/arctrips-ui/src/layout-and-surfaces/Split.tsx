import type { ReactNode } from "react";
import type { LayoutAttrs, Placement } from "./types";

type Ratio = "1:1" | "2:1" | "1:2";
type Gap = 6 | 8 | 12 | 16;
type Rail = "20rem" | "22rem";

export type SplitProps = LayoutAttrs &
  Placement & {
    start: ReactNode;
    end: ReactNode;
    ratio?: Ratio;
    /** A fixed rail beside a fluid column, as on Whale detail pages: 20rem is 320px, 22rem is 352px. It replaces `ratio` and tops out the gap at 32px. */
    rail?: Rail;
    /** Which column is the rail. Default `start`. */
    railSide?: "start" | "end";
    gap?: Gap;
    align?: "start" | "center";
    /** Below the lg breakpoint, show the end column first. DOM order does not change. */
    reverseOnMobile?: boolean;
    /** Keep the end column in view while the start column scrolls, from lg up. */
    stickyEnd?: boolean;
    /** From lg up the columns take the height of the taller one, and each column's child fills it, so a child can push its own footer to the bottom with `mt-auto` (a sticky save bar). Replaces `align`. */
    stretch?: boolean;
  };

const gridClass: Record<Ratio, string> = {
  "1:1": "lg:grid-cols-2",
  "2:1": "lg:grid-cols-3",
  "1:2": "lg:grid-cols-3",
};

const startSpan: Record<Ratio, string> = { "1:1": "", "2:1": "lg:col-span-2", "1:2": "" };
const endSpan: Record<Ratio, string> = { "1:1": "", "2:1": "", "1:2": "lg:col-span-2" };

const gapClass: Record<Gap, string> = { 6: "gap-6", 8: "gap-8", 12: "gap-12", 16: "gap-16" };

const railWidth: Record<Rail, string> = { "20rem": "lg:w-80 lg:shrink-0", "22rem": "lg:w-88 lg:shrink-0" };

const alignClass = { start: "lg:items-start", center: "lg:items-center" } as const;

export default function Split({
  start,
  end,
  ratio = "1:1",
  rail,
  railSide = "start",
  gap,
  align = "start",
  reverseOnMobile = false,
  stickyEnd = false,
  stretch = false,
  className,
  ...rest
}: SplitProps) {
  const resolvedGap: Gap = gap ?? (rail ? 8 : 12);
  const wrapClass = [rail ? "flex flex-col lg:flex-row" : ["flex flex-col lg:grid", gridClass[ratio]].join(" "), gapClass[resolvedGap], stretch ? "lg:items-stretch" : rail ? "lg:items-start" : alignClass[align], className]
    .filter(Boolean)
    .join(" ");
  const fill = stretch ? "lg:flex lg:flex-col lg:*:flex-1" : "";
  const startClass = ["min-w-0", fill, rail ? (railSide === "start" ? railWidth[rail] : "lg:flex-1") : startSpan[ratio]].filter(Boolean).join(" ");
  const endClass = [
    "min-w-0",
    fill,
    rail ? (railSide === "end" ? railWidth[rail] : "lg:flex-1") : endSpan[ratio],
    reverseOnMobile ? "order-first lg:order-none" : "",
    stickyEnd ? "lg:sticky lg:top-24 lg:self-start" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={wrapClass} {...rest}>
      <div className={startClass}>{start}</div>
      <div className={endClass}>{end}</div>
    </div>
  );
}
