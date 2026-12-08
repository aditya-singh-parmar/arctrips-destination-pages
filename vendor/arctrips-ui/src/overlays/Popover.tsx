"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { closedClass, openClass, panelBase, placementClass, placementClassMd, useFlip, widthClass, wrapperClass, type PopoverPlacement, type PopoverWidth } from "./floating";
import { findTrigger, focusableIn } from "./trigger";

export type { PopoverPlacement, PopoverWidth };

export type PopoverTriggerProps = {
  ref: RefObject<HTMLButtonElement | null>;
  "aria-expanded": boolean;
  "aria-controls": string;
  onClick: () => void;
};

export type PopoverProps = {
  /**
   * Renders the trigger. The popover also sets aria-expanded, aria-controls and
   * aria-haspopup on the trigger element itself, so a Button needs only onClick.
   */
  renderTrigger: (props: PopoverTriggerProps) => ReactNode;
  children: ReactNode;
  /** The accessible name of the panel. */
  label: string;
  placement?: PopoverPlacement;
  width?: PopoverWidth;
  /** Controlled open state. Leave it out and the popover keeps its own. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `region` is for a disclosure panel that does not take over the page, such as a notification list. Default "dialog". */
  role?: "dialog" | "region";
  /** Removes the 12px padding and clips the content to the panel's corners, for a list that runs edge to edge. Default false. */
  flush?: boolean;
  /** Flip to the other side near the viewport edge. Set false for a panel held open in a docs specimen. Default true. */
  flip?: boolean;
};

export default function Popover({ renderTrigger, children, label, placement = "below-start", width = "sm", open, onOpenChange, role = "dialog", flush = false, flip = true }: PopoverProps) {
  const panelId = useId();
  const wrapper = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [inner, setInner] = useState(false);
  const isOpen = open ?? inner;
  const wasOpen = useRef(isOpen);
  const placed = useFlip(isOpen, placement, wrapper, panel, flip);

  const getTrigger = useCallback(() => triggerRef.current ?? findTrigger(wrapper.current, panel.current), []);

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );

  // Keep the trigger's ARIA in step, whatever element the caller rendered.
  useEffect(() => {
    const el = getTrigger();
    if (!el) return;
    el.setAttribute("aria-expanded", String(isOpen));
    el.setAttribute("aria-controls", panelId);
    if (role === "dialog") el.setAttribute("aria-haspopup", "dialog");
    else el.removeAttribute("aria-haspopup");
  }, [isOpen, panelId, getTrigger, role]);

  // Move focus into the panel when a reader opens it, never on first render.
  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      const first = focusableIn(panel.current)[0];
      (first ?? panel.current)?.focus();
    }
    wasOpen.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      getTrigger()?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, setOpen, getTrigger]);

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || event.shiftKey) return;
    const items = focusableIn(panel.current);
    const last = items[items.length - 1];
    if (!last || document.activeElement === last || document.activeElement === panel.current) setOpen(false);
  };

  const panelClasses = [
    panelBase,
    flush ? "" : "p-3",
    width === "md" ? placementClassMd[placed] : placementClass[placed],
    widthClass[width],
    isOpen ? openClass : `${closedClass}${width === "md" ? " max-md:hidden" : ""}`,
  ].join(" ");

  return (
    <div ref={wrapper} className={wrapperClass[width]}>
      {renderTrigger({ ref: triggerRef, "aria-expanded": isOpen, "aria-controls": panelId, onClick: () => setOpen(!isOpen) })}
      <div ref={panel} id={panelId} role={role} aria-label={label} tabIndex={-1} onKeyDown={onPanelKeyDown} className={panelClasses}>
        {children}
      </div>
    </div>
  );
}
