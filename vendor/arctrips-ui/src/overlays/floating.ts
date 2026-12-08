import { useLayoutEffect, useState, type RefObject } from "react";

/**
 * The Floating layer recipe shared by Popover and DropdownMenu: a static
 * placement map plus one measured flip. Below md a wide panel drops into the
 * page flow instead of floating.
 */
export type PopoverPlacement = "below-start" | "below-end" | "above-start" | "above-end";
export type PopoverWidth = "sm" | "md" | "lg";

/** Radius, hairline ring and the navy lift shadow. Padding belongs to the caller: Popover p-3, DropdownMenu p-1. */
/** A panel never runs off the screen: past the popover maximum its content scrolls inside it. */
export const panelBase = "z-50 max-h-popover-max overflow-y-auto overscroll-contain rounded-card bg-paper shadow-lift ring-1 ring-neutral-900/10 transition duration-100 ease-arc";

export const placementClass: Record<PopoverPlacement, string> = {
  "below-start": "absolute top-full left-0 mt-2",
  "below-end": "absolute top-full right-0 mt-2",
  "above-start": "absolute bottom-full left-0 mb-2",
  "above-end": "absolute bottom-full right-0 mb-2",
};

/** Wide panels sit in flow below md and float from md up. */
export const placementClassMd: Record<PopoverPlacement, string> = {
  "below-start": "static mt-2 md:absolute md:top-full md:left-0",
  "below-end": "static mt-2 md:absolute md:top-full md:right-0",
  "above-start": "static mt-2 md:absolute md:bottom-full md:left-0 md:mt-0 md:mb-2",
  "above-end": "static mt-2 md:absolute md:bottom-full md:right-0 md:mt-0 md:mb-2",
};

export const widthClass: Record<PopoverWidth, string> = {
  sm: "w-72",
  md: "w-full max-w-lede md:w-lede",
  lg: "w-80 sm:w-100",
};

export const wrapperClass: Record<PopoverWidth, string> = {
  sm: "relative inline-flex",
  md: "relative flex w-full flex-col items-start md:inline-flex md:w-auto",
  lg: "relative inline-flex",
};

export const openClass = "visible scale-100 opacity-100";
/** Closed stays in the tree, invisible, so opening can play the 100ms zoom and fade. */
export const closedClass = "pointer-events-none invisible scale-95 opacity-0";

const opposite: Record<PopoverPlacement, PopoverPlacement> = {
  "below-start": "above-start",
  "below-end": "above-end",
  "above-start": "below-start",
  "above-end": "below-end",
};

/** Keeps a panel at least this far inside the viewport edge before it flips. */
const collisionPadding = 16;

/**
 * The placement to draw: the asked one while the open panel fits inside the
 * viewport with 16px padding, otherwise the opposite side when that fits (or
 * has more room). Measured when it opens and again on scroll and resize, from
 * the trigger's box and the panel's height, so it never depends on which side
 * is showing. `enabled` false (docs specimens held open) never flips. A panel
 * in page flow (static) never flips.
 */
export function useFlip(
  isOpen: boolean,
  placement: PopoverPlacement,
  wrapper: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  enabled = true,
): PopoverPlacement {
  const [flipped, setFlipped] = useState(false);

  useLayoutEffect(() => {
    if (!isOpen || !enabled) {
      setFlipped(false);
      return;
    }
    const measure = () => {
      const box = panel.current;
      const anchor = wrapper.current;
      if (!box || !anchor || getComputedStyle(box).position === "static") return;
      const height = box.offsetHeight + 8;
      const rect = anchor.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - collisionPadding;
      const spaceAbove = rect.top - collisionPadding;
      const below = placement.startsWith("below");
      const room = below ? spaceBelow : spaceAbove;
      const other = below ? spaceAbove : spaceBelow;
      setFlipped(room < height && other > room);
    };
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [isOpen, enabled, placement, wrapper, panel]);

  return flipped ? opposite[placement] : placement;
}
