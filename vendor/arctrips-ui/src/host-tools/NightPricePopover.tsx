"use client";

import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { closedClass, openClass } from "../overlays/floating";
import { findTrigger } from "../overlays/trigger";

export type NightPricePopoverTriggerProps = { ref: RefObject<HTMLElement | null> };

export type NightPricePopoverProps = {
  /** The NightPriceStack. The popover is for reading only: nothing inside it takes focus or a click. */
  children: ReactNode;
  /**
   * Renders the trigger. The popover finds the first focusable element in it and wires
   * aria-describedby to it. Leave it out to anchor to the element the popover sits in,
   * such as a calendar cell (the popover is then a child of that cell).
   */
  renderTrigger?: () => ReactNode;
  /** The side to try first. It flips when the other side has more room inside the scroll container. Default "below". */
  placement?: "below" | "above";
  /** Holds the panel open on the side asked, without flipping, for docs specimens. Real use leaves it out. */
  forceOpen?: boolean;
};

type Vertical = "below" | "above";
type Horizontal = "start" | "center" | "end";

const showDelay = 300;
const gap = 8;
const edge = 8;

const verticalClass: Record<Vertical, string> = { below: "top-full mt-2", above: "bottom-full mb-2" };
const horizontalClass: Record<Horizontal, string> = { start: "left-0", center: "left-1/2 -translate-x-1/2", end: "right-0" };

/** The box the panel must stay inside: the viewport. The open panel floats in a portal, so no scroll container can cut it. */
function clipBox(): { top: number; bottom: number; left: number; right: number } {
  return { top: 0, bottom: window.innerHeight, left: 0, right: window.innerWidth };
}

/**
 * Shows a night's price stack from a calendar cell or any trigger. Hover (after
 * 300ms) and keyboard focus show it, Escape and leaving hide it, a tap on touch
 * toggles it. The panel is not interactive and never takes focus. It places
 * itself inside the nearest scroll container: below or above, at the start,
 * centre or end of the trigger, whichever fits the viewport. It renders in a portal
 * with fixed placement, so a short scroll container (a calendar grid) never crops it.
 * Below 768px prefer a BottomSheet.
 */
export default function NightPricePopover({ children, renderTrigger, placement = "below", forceOpen = false }: NightPricePopoverProps) {
  const panelId = useId();
  const wrapper = useRef<HTMLSpanElement | null>(null);
  const marker = useRef<HTMLSpanElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [shown, setShown] = useState(false);
  const [placed, setPlaced] = useState<{ v: Vertical; h: Horizontal } | null>(null);
  const open = shown || forceOpen;

  const getTrigger = useCallback((): HTMLElement | null => (renderTrigger ? findTrigger(wrapper.current) : (marker.current?.parentElement ?? null)), [renderTrigger]);

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const hide = useCallback(() => {
    clear();
    setShown(false);
  }, [clear]);

  // Listeners live on the trigger, so the cell keeps its own handlers and tab order.
  useEffect(() => {
    const el = getTrigger();
    triggerRef.current = el;
    if (!el) return;
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      clear();
      timer.current = setTimeout(() => setShown(true), showDelay);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hide();
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") setShown((v) => !v);
    };
    const onFocus = () => {
      if (el.matches(":focus-visible")) {
        clear();
        setShown(true);
      }
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", hide);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("focus", onFocus);
    el.addEventListener("blur", hide);
    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", hide);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("focus", onFocus);
      el.removeEventListener("blur", hide);
      clear();
    };
  }, [getTrigger, clear, hide]);

  useEffect(() => {
    const el = triggerRef.current;
    if (!el) return;
    if (open) el.setAttribute("aria-describedby", panelId);
    else el.removeAttribute("aria-describedby");
  }, [open, panelId]);

  // Escape closes. A touch tap outside closes.
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };
    const onOutside = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !triggerRef.current?.contains(e.target as Node)) hide();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
    };
  }, [shown, hide]);

  // Place the open panel inside its scroll container, again on scroll and resize.
  useLayoutEffect(() => {
    if (!open) {
      setPlaced(null);
      return;
    }
    const measure = () => {
      const box = panel.current;
      const anchor = triggerRef.current;
      if (!box || !anchor) return;
      if (forceOpen) {
        setPlaced({ v: placement, h: "start" });
        return;
      }
      const r = anchor.getBoundingClientRect();
      const clip = clipBox();
      const w = box.offsetWidth;
      const h = box.offsetHeight + gap;
      const room = { below: clip.bottom - r.bottom - edge, above: r.top - clip.top - edge };
      const other: Vertical = placement === "below" ? "above" : "below";
      const v: Vertical = room[placement] >= h || room[placement] >= room[other] ? placement : other;
      const fits: Record<Horizontal, boolean> = {
        start: r.left + w <= clip.right - edge && r.left >= clip.left + edge,
        end: r.right - w >= clip.left + edge && r.right <= clip.right - edge,
        center: r.left + r.width / 2 - w / 2 >= clip.left + edge && r.left + r.width / 2 + w / 2 <= clip.right - edge,
      };
      const hz: Horizontal = fits.start ? "start" : fits.end ? "end" : fits.center ? "center" : "start";
      // Geometry, not a design value: the fixed panel follows its trigger.
      const left = hz === "start" ? r.left : hz === "end" ? r.right - w : r.left + r.width / 2 - w / 2;
      const top = v === "below" ? r.bottom + gap : r.top - h;
      box.style.left = `${Math.round(Math.max(clip.left + edge, Math.min(left, clip.right - edge - w)))}px`;
      box.style.top = `${Math.round(Math.max(clip.top + edge, top))}px`;
      setPlaced((prev) => (prev && prev.v === v && prev.h === hz ? prev : { v, h: hz }));
    };
    measure();
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
    };
  }, [open, placement, forceOpen]);

  const side = placed ?? { v: placement, h: "start" as Horizontal };
  // Docs specimens held open stay in flow next to their trigger; a real popover floats in a portal.
  const where = forceOpen ? ["absolute", verticalClass[side.v], horizontalClass[side.h]].join(" ") : "fixed top-0 left-0";
  const panelEl = open ? (
    <div
      ref={panel}
      id={panelId}
      role="tooltip"
      className={["pointer-events-none z-50 w-72 transition duration-100 ease-arc", where, placed ? openClass : closedClass].join(" ")}
    >
      {children}
    </div>
  ) : null;
  const panelNode = panelEl && !forceOpen && typeof document !== "undefined" ? createPortal(panelEl, wrapper.current?.closest("[data-scope]") ?? document.body) : panelEl;

  if (renderTrigger) {
    return (
      <span ref={wrapper} className="relative inline-flex">
        {renderTrigger()}
        {panelNode}
      </span>
    );
  }
  return (
    <>
      <span ref={marker} aria-hidden="true" className="hidden" />
      {panelNode}
    </>
  );
}
