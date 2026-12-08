"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactElement } from "react";
import { findTrigger } from "./trigger";

export type TooltipPlacement = "above" | "below" | "left" | "right";

export type TooltipProps = {
  /** One line, up to about 60 characters. Never essential information. */
  content: string;
  /** A focusable element, such as an IconButton. */
  children: ReactElement;
  placement?: TooltipPlacement;
  /** Classes for the wrapper, for example "w-full" so a full-width row keeps its width. */
  className?: string;
  /** Holds the label on screen, for docs specimens. Real use leaves it out. */
  forceOpen?: boolean;
};

/** The padding bridges the gap to the trigger, so the pointer can reach the label. */
const placementClass: Record<TooltipPlacement, string> = {
  above: "bottom-full left-1/2 -translate-x-1/2 pb-2",
  below: "top-full left-1/2 -translate-x-1/2 pt-2",
  left: "right-full top-1/2 -translate-y-1/2 pr-2",
  right: "left-full top-1/2 -translate-y-1/2 pl-2",
};

/** The arrow: a square turned 45 degrees, half over the label's edge that faces the trigger. */
const arrowClass: Record<TooltipPlacement, string> = {
  above: "-bottom-1 left-1/2 -translate-x-1/2",
  below: "-top-1 left-1/2 -translate-x-1/2",
  left: "-right-1 top-1/2 -translate-y-1/2",
  right: "-left-1 top-1/2 -translate-y-1/2",
};

const showDelay = 300;

export default function Tooltip({ content, children, placement = "above", className = "", forceOpen = false }: TooltipProps) {
  const id = useId();
  const wrapper = useRef<HTMLSpanElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [visible, setVisible] = useState(false);

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const hide = useCallback(() => {
    clear();
    setVisible(false);
  }, [clear]);

  useEffect(() => {
    const el = findTrigger(wrapper.current);
    el?.setAttribute("aria-describedby", id);
  }, [id]);

  useEffect(() => clear, [clear]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [visible, hide]);

  return (
    <span
      ref={wrapper}
      className={`relative inline-flex ${className}`}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        clear();
        timer.current = setTimeout(() => setVisible(true), showDelay);
      }}
      onPointerLeave={hide}
      onFocus={(event) => {
        // Keyboard focus shows at once. A click that focuses the trigger does not.
        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) {
          clear();
          setVisible(true);
        }
      }}
      onBlur={hide}
    >
      {children}
      <span
        className={[
          "absolute z-50 transition duration-100 ease-arc",
          placementClass[placement],
          visible || forceOpen ? "visible opacity-100" : "hidden",
        ].join(" ")}
      >
        <span className="relative block">
          <span id={id} role="tooltip" className="block w-max max-w-xs rounded-control bg-neutral-900 px-3 py-2 text-center text-control text-paper">
            {content}
          </span>
          <span aria-hidden="true" className={`absolute size-2 rotate-45 bg-neutral-900 ${arrowClass[placement]}`} />
        </span>
      </span>
    </span>
  );
}
