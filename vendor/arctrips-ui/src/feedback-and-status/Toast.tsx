"use client";

import { CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconButton } from "../buttons-and-links";

export type ToastTone = "neutral" | "success" | "error";
export type ToastAction = { label: string; onAction: () => void };

export type ToastProps = {
  tone?: ToastTone;
  message: string;
  action?: ToastAction;
  onDismiss: () => void;
  /** Keeps the toast on screen with no timer. For specimens and docs, not for real toasts. */
  hold?: boolean;
};

export type ToastItem = {
  id: string;
  tone?: ToastTone;
  message: string;
  action?: ToastAction;
};

/** How long a toast stays: 5s for one line, 7s for a long message, 8s when it carries an action. */
export const toastDurationMs = { short: 5000, long: 7000, action: 8000 } as const;

/** A message of this many characters or more runs to two lines and gets the long time. */
export const toastLongMessage = 90;

/** The most toasts on screen at once. A new one drops the oldest. */
export const toastMax = 3;

export function toastDuration(message: string, action?: ToastAction): number {
  if (action) return toastDurationMs.action;
  return message.length >= toastLongMessage ? toastDurationMs.long : toastDurationMs.short;
}

/** One glyph colour for every tone: the shape says what happened, not the colour. */
const iconMap: Record<ToastTone, LucideIcon> = {
  neutral: Info,
  success: CircleCheck,
  error: TriangleAlert,
};

/** Enter and exit time, the design system's 250ms for reveals. Keep equal to the duration-250 classes below. */
const toastMotionMs = 250;

/**
 * A short confirmation after an action, on a navy plate. It fades in and rises
 * 8px, then leaves after 5, 7 or 8 seconds by length (paused while hovered or
 * focused), or at once on the action or the dismiss button. It fades out and
 * sinks 8px, the stack closes the gap, and only then is `onDismiss` called, so
 * the owner of the list removes it after the exit. It carries a dismiss button
 * only when it has an action or runs long. Anything the guest must act on is
 * an Alert, not a Toast. Announced by the ToastRegion that holds it.
 */
export default function Toast({ tone = "neutral", message, action, onDismiss, hold = false }: ToastProps) {
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState<"enter" | "in" | "out">("enter");
  const shell = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);

  // The first frame paints in the hidden state, the second flips it, so the transition always runs
  // (a CSS-only @starting-style entry is skipped when the browser coalesces the mount with the first paint).
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setPhase((p) => (p === "enter" ? "in" : p)));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  const exitTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(exitTimer.current), []);

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    setPhase("out");
    const el = shell.current;
    if (el) {
      // Close the space this toast held, so the others slide into it instead of jumping.
      const gap = parseFloat(getComputedStyle(el.parentElement ?? el).rowGap) || 0;
      el.style.height = `${el.offsetHeight}px`;
      el.style.overflow = "hidden";
      void el.offsetHeight;
      el.style.transition = `height ${toastMotionMs}ms var(--ease-arc), margin-bottom ${toastMotionMs}ms var(--ease-arc)`;
      el.style.height = "0px";
      el.style.marginBottom = `${-gap}px`;
    }
    exitTimer.current = setTimeout(() => dismiss.current(), toastMotionMs);
  }, []);

  const duration = toastDuration(message, action);
  useEffect(() => {
    if (hold || paused || phase === "out") return;
    const timer = setTimeout(leave, duration);
    return () => clearTimeout(timer);
  }, [hold, paused, phase, duration, leave]);

  const Icon = iconMap[tone];
  const showDismiss = Boolean(action) || message.length >= toastLongMessage;
  const phaseClass =
    phase === "in" ? "translate-y-0 opacity-100" : phase === "enter" ? "translate-y-2 opacity-0" : "translate-y-2 opacity-0";
  return (
    <div ref={shell} className="w-full">
      <div
        data-ground="navy"
        data-phase={phase}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className={[
          "pointer-events-auto flex w-full items-center gap-3 rounded-card bg-navy py-3 pl-4 pr-3 text-paper shadow-raise transition duration-250 ease-arc motion-reduce:translate-y-0",
          phaseClass,
        ].join(" ")}
      >
        <span className="flex h-6 shrink-0 items-center text-ocean-300">
          <Icon size={20} strokeWidth={2} aria-hidden="true" />
        </span>
        <p className="min-w-0 flex-1 text-body text-paper">{message}</p>
        {action ? (
          <button
            type="button"
            onClick={() => {
              action.onAction();
              leave();
            }}
            className="min-h-tap shrink-0 px-2 text-body font-semibold text-ocean-300 underline underline-offset-4 transition-colors duration-150 ease-arc hover:text-paper active:text-ocean-200"
          >
            {action.label}
          </button>
        ) : null}
        {showDismiss ? (
          <span className="-my-2 shrink-0">
            <IconButton icon={X} label="Dismiss" variant="onNavy" size="sm" onClick={leave} />
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** "none" sits 16px (24px from md) above the window edge. "bar" lifts the stack above a 64px mobile bottom bar. */
export type ToastBottomOffset = "none" | "bar";

const offsetClass: Record<ToastBottomOffset, string> = {
  none: "bottom-4 md:bottom-6",
  bar: "bottom-24 md:bottom-6",
};

/**
 * The live region that holds toasts, bottom centre, 580px wide at most and a
 * 16px gutter at each side. It shows the newest three. It stays mounted so new
 * toasts are announced politely. Pass bottomOffset="bar" under a fixed bottom bar.
 */
export function ToastRegion({
  toasts,
  onDismiss,
  bottomOffset = "none",
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  bottomOffset?: ToastBottomOffset;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={["pointer-events-none fixed inset-x-4 z-50 mx-auto flex max-w-measure flex-col gap-2", offsetClass[bottomOffset]].join(" ")}
    >
      {toasts.slice(-toastMax).map((t) => (
        <Toast key={t.id} tone={t.tone} message={t.message} action={t.action} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}

/** Holds the list of toasts, newest last, at most three. `push` returns the new id. */
export function useToastQueue() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const push = useCallback((toast: Omit<ToastItem, "id">) => {
    counter.current += 1;
    const id = `toast-${counter.current}`;
    setToasts((current) => [...current, { ...toast, id }].slice(-toastMax));
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  return { toasts, push, dismiss };
}
