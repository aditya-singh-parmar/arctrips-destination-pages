"use client";

import { useEffect, useRef, useState } from "react";
import Logo from "../foundations/Logo";

export type ModeSwitchScreenProps = {
  /** Which side the person is moving to. Sets the title and the line under it. */
  to: "hosting" | "travelling";
  /** Called when the moment ends: 1 second, 0.5 seconds with reduced motion. Navigate here. */
  onDone?: () => void;
  /** Holds the bar part way and never calls `onDone`, for specimens and screenshots. */
  hold?: boolean;
  /** Fills the nearest positioned parent instead of the screen, for specimens. */
  contained?: boolean;
};

const lines = {
  hosting: { title: "Switching to hosting", detail: "Opening your dashboard" },
  travelling: { title: "Switching to travelling", detail: "Opening stays" },
} as const;

/**
 * The calm full-screen moment between the guest side and the host side: the
 * logo, "Switching to hosting" and a thin progress bar. A polite status
 * message. Show it after the mode switch row is chosen, then navigate in
 * `onDone`. Client component.
 */
export default function ModeSwitchScreen({ to, onDone, hold = false, contained = false }: ModeSwitchScreenProps) {
  const [filled, setFilled] = useState(false);
  const { title, detail } = lines[to];
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    if (hold) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = setTimeout(() => setFilled(true), 30);
    const end = setTimeout(() => done.current?.(), reduced ? 500 : 1000);
    return () => {
      clearTimeout(start);
      clearTimeout(end);
    };
  }, [hold]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`${contained ? "absolute" : "fixed"} inset-0 z-60 flex flex-col items-center justify-center gap-3 bg-paper p-6 text-center`}
    >
      <Logo variant="lockup" size="md" decorative />
      <p className="mt-4 text-panel text-navy">{title}</p>
      <p className="text-control text-neutral-600">{detail}</p>
      <div aria-hidden="true" className="mt-4 h-1 w-40 overflow-hidden rounded-full bg-neutral-100">
        <div
          className={`h-full w-full origin-left rounded-full bg-azure-600 transition-transform duration-1000 ease-arc motion-reduce:transition-none ${hold ? "scale-x-60" : filled ? "scale-x-100" : "scale-x-0"}`}
        />
      </div>
    </div>
  );
}
