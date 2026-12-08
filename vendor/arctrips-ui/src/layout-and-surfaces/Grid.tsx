import type { ElementType, ReactNode } from "react";
import type { LayoutAttrs, Placement } from "./types";

type Gap = 4 | 6 | 8;

export type GridCols = {
  base?: 1 | 2;
  /** From 640px. Whale steps a value-prop row to 2 here, then to 4 at lg. */
  sm?: 2 | 3;
  md?: 1 | 2 | 3 | 4;
  lg?: 1 | 2 | 3 | 4 | 6;
};

export type GridProps = LayoutAttrs &
  Placement & {
    children: ReactNode;
    /** Columns per breakpoint, mobile first. Default is 1, 2 and 3. */
    cols?: GridCols;
    gap?: Gap;
    /** `stretch` gives every item the height of the tallest. `start` lets each keep its own. */
    align?: "stretch" | "start";
    as?: "div" | "ul";
  };

const baseClass = { 1: "grid-cols-1", 2: "grid-cols-2" } as const;
const smClass = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" } as const;
const mdClass = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" } as const;
const lgClass = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 6: "lg:grid-cols-6" } as const;

const gapClass: Record<Gap, string> = { 4: "gap-4", 6: "gap-6", 8: "gap-8" };

const alignClass = { stretch: "items-stretch", start: "items-start" } as const;

const defaultCols: GridCols = { base: 1, md: 2, lg: 3 };

export default function Grid({ children, cols = defaultCols, gap = 6, align = "stretch", as = "div", className, ...rest }: GridProps) {
  const Tag: ElementType = as;
  const classes = [
    "grid",
    alignClass[align],
    baseClass[cols.base ?? 1],
    cols.sm ? smClass[cols.sm] : "",
    cols.md ? mdClass[cols.md] : "",
    cols.lg ? lgClass[cols.lg] : "",
    gapClass[gap],
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
