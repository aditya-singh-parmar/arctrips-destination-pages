import type { HTMLAttributes } from "react";

/** The pass-through attributes every layout component accepts. */
export type LayoutAttrs = Pick<HTMLAttributes<HTMLElement>, "id" | "aria-label" | "aria-labelledby" | "aria-describedby">;

/** Placement only: a layout component takes a className to be positioned, never restyled. */
export type Placement = { className?: string };
