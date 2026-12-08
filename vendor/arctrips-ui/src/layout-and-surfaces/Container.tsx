import type { ElementType, ReactNode } from "react";
import type { LayoutAttrs, Placement } from "./types";

type Width = "wrap" | "measure" | "page";

export type ContainerProps = LayoutAttrs &
  Placement & {
    children: ReactNode;
    as?: "div" | "main" | "header" | "footer" | "nav";
    /** `wrap` is the 1200px page column, padding included. `measure` is the 768px reading column for long-form pages. Both pad 16px, then 32px from 768px. `page` is the host app page: it fills the space beside the rail, so collapsing the rail widens the page instead of leaving a gap; 16px gutter below 1024px and 40px from there. */
    width?: Width;
    /** `default` pads 16px, then 32px from 768px. `tight` keeps 16px at every width on `wrap` and `measure`, for a page that shares the screen with a side rail. */
    gutter?: "default" | "tight";
  };

const widthClass: Record<Width, string> = {
  wrap: "max-w-wrap",
  measure: "max-w-3xl",
  page: "",
};
const padClass: Record<Width, string> = {
  wrap: "mx-auto px-4 md:px-8",
  measure: "mx-auto px-4 md:px-8",
  page: "px-page-x lg:px-page-x-lg",
};

export default function Container({ children, as = "div", width = "wrap", gutter = "default", className, ...rest }: ContainerProps) {
  const Tag: ElementType = as;
  return (
    <Tag className={["w-full", gutter === "tight" && width !== "page" ? "mx-auto px-4" : padClass[width], widthClass[width], className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </Tag>
  );
}
