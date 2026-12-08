"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { IconButton } from "../buttons-and-links";
import { Section, Stack } from "../layout-and-surfaces";
import { SectionIntro } from "../typography";

export type ScrollRowProps = {
  heading: string;
  lede?: string;
  /** The cards. Each becomes one snap stop. */
  children: ReactNode;
  /** Names the scrolling list for assistive tech, for example "Places to stay". */
  label: string;
  ground?: "paper" | "sunken";
};

/**
 * A horizontal row of cards that snaps. A swipe on a phone; previous and next
 * buttons from 768px that disable at the ends. The row is a focusable region,
 * so arrow keys scroll it. Client component.
 */
export default function ScrollRow({ heading, lede, children, label, ground = "paper" }: ScrollRowProps) {
  const id = useId();
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  function go(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <Section ground={ground} labelledBy={id}>
      <Stack gap={8}>
        <div className="flex items-end justify-between gap-6">
          <SectionIntro heading={heading} lede={lede} id={id} />
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <IconButton icon={ChevronLeft} label="Previous" variant="outline" disabled={edge.start} onClick={() => go(-1)} />
            <IconButton icon={ChevronRight} label="Next" variant="outline" disabled={edge.end} onClick={() => go(1)} />
          </div>
        </div>
        <ul
          ref={track}
          tabIndex={0}
          aria-label={label}
          onScroll={measure}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-azure-600/50"
        >
          {Children.map(children, (child) => (
            <li className="w-72 shrink-0 snap-start sm:w-80">{child}</li>
          ))}
        </ul>
      </Stack>
    </Section>
  );
}
