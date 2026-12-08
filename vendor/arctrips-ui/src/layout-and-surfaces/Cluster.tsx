import type { ElementType, ReactNode } from "react";
import type { LayoutAttrs, Placement } from "./types";

type Gap = 1 | 2 | 3 | 4 | 6 | 8;
type Justify = "start" | "center" | "end" | "between";
type Align = "start" | "center" | "baseline";

export type ClusterProps = LayoutAttrs &
  Placement & {
    children: ReactNode;
    gap?: Gap;
    justify?: Justify;
    align?: Align;
    as?: "div" | "ul";
    /** One line that scrolls inside itself, for chip rails. It takes focus so a keyboard can scroll it: pass an aria-label. */
    nowrap?: boolean;
    /** With `nowrap`: run the rail to the panel edge on a phone (24px negative margin and padding), as Whale's month scroller does. */
    bleed?: boolean;
    /** With `nowrap`: wrap onto more lines from 1024px instead of scrolling. */
    wrapFrom?: "lg";
  };

const gapClass: Record<Gap, string> = {
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
  8: "gap-8",
};

const justifyClass: Record<Justify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

const alignClass: Record<Align, string> = {
  start: "items-start",
  center: "items-center",
  baseline: "items-baseline",
};

export default function Cluster({
  children,
  gap = 3,
  justify = "start",
  align = "center",
  as = "div",
  nowrap = false,
  bleed = false,
  wrapFrom,
  className,
  ...rest
}: ClusterProps) {
  const scrollProps = nowrap
    ? { tabIndex: 0, role: as === "div" && rest["aria-label"] ? "region" : undefined }
    : {};
  const Tag: ElementType = as;
  const classes = [
    "flex",
    nowrap ? ["flex-nowrap overflow-x-auto", wrapFrom === "lg" ? "lg:flex-wrap lg:overflow-visible" : "", bleed ? "-mx-6 px-6 pb-2" : ""].filter(Boolean).join(" ") : "flex-wrap",
    gapClass[gap],
    justifyClass[justify],
    alignClass[align],
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag className={classes} {...scrollProps} {...rest}>
      {children}
    </Tag>
  );
}
