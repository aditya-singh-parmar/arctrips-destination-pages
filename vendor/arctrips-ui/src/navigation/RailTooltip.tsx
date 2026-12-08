"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

type Props = {
  /** One line naming the row, for example "Bookings, 2 need your reply". */
  content: string;
  children: ReactNode;
  /** Off, the children render with no wrapper behaviour. */
  enabled: boolean;
};

const gap = 8;

/**
 * The label beside a collapsed SideNav row. It renders in a portal with fixed
 * placement, so the rail's own scrolling never clips it. It shows
 * at once, on mouse hover and on keyboard focus. Escape and any scroll hide it.
 * Internal to the category, not exported from the barrel.
 */
export default function RailTooltip({ content, children, enabled }: Props) {
  const [at, setAt] = useState<{ x: number; y: number; root: Element } | null>(null);

  useEffect(() => {
    if (!at) return;
    const hide = () => setAt(null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide, true);
    };
  }, [at]);

  if (!enabled) return <>{children}</>;

  const show = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    // Geometry, not a design value: the fixed label follows its row.
    // The label renders inside the nearest data-scope element, so the host scope reaches it.
    setAt({ x: Math.round(r.right + gap), y: Math.round(r.top + r.height / 2), root: el.closest("[data-scope]") ?? document.body });
  };

  return (
    <span
      className="flex w-full"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show(event.currentTarget);
      }}
      onPointerLeave={() => setAt(null)}
      onFocus={(event) => {
        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) show(event.currentTarget);
      }}
      onBlur={() => setAt(null)}
    >
      {children}
      {at && typeof document !== "undefined"
        ? createPortal(
            <span
              aria-hidden="true"
              className="pointer-events-none fixed top-0 left-0 z-50 block w-max max-w-xs rounded-control bg-navy px-3 py-2 text-control-sm font-medium text-paper"
              style={{ transform: `translate(${at.x}px, calc(${at.y}px - 50%))` }} // allow-style
            >
              {content}
            </span>,
            at.root,
          )
        : null}
    </span>
  );
}
