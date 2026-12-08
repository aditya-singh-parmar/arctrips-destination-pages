"use client";

import { useEffect, useRef, type RefObject } from "react";
import { focusableIn } from "../overlays/trigger";

type Options = {
  open: boolean;
  onClose: () => void;
  /** The element that holds the trigger and the panel. A press outside it closes the panel. */
  wrapper: RefObject<HTMLElement | null>;
  panel: RefObject<HTMLElement | null>;
  /** The trigger to hand focus back to when Escape closes the panel. */
  trigger: () => HTMLElement | null;
};

/**
 * The behaviour of a floating panel that hangs from a field: focus moves in
 * when a reader opens it (never on first render), Escape and an outside press
 * close it, and tabbing past the last control closes it. Internal to this
 * category: SearchBar and DateRangePicker draw their own panels so they can
 * stay inside their container.
 */
export function useDismissablePanel({ open, onClose, wrapper, panel, trigger }: Options) {
  const wasOpen = useRef(open);

  useEffect(() => {
    if (open && !wasOpen.current) {
      const first = focusableIn(panel.current)[0];
      (first ?? panel.current)?.focus();
    }
    wasOpen.current = open;
  }, [open, panel]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const back = trigger();
        onClose();
        back?.focus();
        return;
      }
      if (event.key !== "Tab" || event.shiftKey) return;
      const items = focusableIn(panel.current);
      const last = items[items.length - 1];
      if (panel.current?.contains(document.activeElement) && (!last || document.activeElement === last)) onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, wrapper, panel, trigger]);
}
