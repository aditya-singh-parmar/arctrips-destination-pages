import type { ElementType, ReactNode } from "react";
import type { LayoutAttrs, Placement } from "./types";

type Gap = 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16;
type Align = "start" | "center" | "end" | "stretch";

export type StackProps = LayoutAttrs &
  Placement & {
    children: ReactNode;
    gap?: Gap;
    align?: Align;
    as?: "div" | "ul" | "ol" | "section";
  };

const gapClass: Record<Gap, string> = {
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
  8: "gap-8",
  12: "gap-12",
  16: "gap-16",
};

const alignClass: Record<Align, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

export default function Stack({ children, gap = 4, align = "stretch", as = "div", className, ...rest }: StackProps) {
  const Tag: ElementType = as;
  return (
    <Tag className={["flex flex-col", gapClass[gap], alignClass[align], className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </Tag>
  );
}
