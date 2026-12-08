import { createElement, type ReactNode } from "react";
import type { Level } from "./cx";

/** A heading at the level the page outline needs, styled by the caller. */
export function Heading({ level, className, children }: { level: Level; className?: string; children: ReactNode }) {
  return createElement(`h${level}`, { className }, children);
}
