"use client";

import { TriangleAlert } from "lucide-react";
import { useEffect, useId, useRef, type MouseEvent } from "react";
import { formatCount } from "../lib/format";

export type FormError = { fieldId: string; message: string };

export type ErrorSummaryProps = {
  errors: readonly FormError[];
  /** Defaults to a line built from the count. */
  title?: string;
  /** Moves focus to the summary when it appears. Turn it off only for static docs examples. */
  autoFocus?: boolean;
  /** Change this on every submit attempt, so a second failed submit moves focus back to the summary. */
  focusKey?: number | string;
};

function defaultTitle(count: number): string {
  return count === 1 ? "There is 1 problem with your details" : `There are ${formatCount(count, "problem", "problems")} with your details`;
}

const focusable = "input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])";

/** The box at the top of a form that lists every problem with a link to its field. */
export default function ErrorSummary({ errors, title, autoFocus = true, focusKey }: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const shown = errors.length > 0;

  useEffect(() => {
    if (shown && autoFocus) ref.current?.focus();
  }, [shown, autoFocus, focusKey]);

  if (!shown) return null;

  function goTo(event: MouseEvent<HTMLAnchorElement>, fieldId: string) {
    const target = document.getElementById(fieldId);
    if (!target) return;
    event.preventDefault();
    const control = target.matches(focusable) ? target : (target.querySelector<HTMLElement>("input:checked:not([disabled])") ?? target.querySelector<HTMLElement>(focusable));
    (control ?? target).focus();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div
      ref={ref}
      role="alert"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="flex scroll-mt-24 flex-col gap-2 rounded-card border border-neutral-150 bg-paper px-3 py-2 text-control text-error-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
    >
      <p id={titleId} className="flex items-center gap-2 font-medium">
        <TriangleAlert size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        {title ?? defaultTitle(errors.length)}
      </p>
      <ul className="flex list-disc flex-col gap-2 pl-4">
        {errors.map((error) => (
          <li key={error.fieldId}>
            <a
              href={`#${error.fieldId}`}
              onClick={(event) => goTo(event, error.fieldId)}
              className="inline-flex min-h-tap items-center underline underline-offset-4 transition-colors duration-150 ease-arc hover:text-error-700"
            >
              {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
