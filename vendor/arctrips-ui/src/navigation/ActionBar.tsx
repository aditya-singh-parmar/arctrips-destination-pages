import type { ReactNode } from "react";

export type ActionBarProps = {
  /** The main action, normally one Button. */
  children: ReactNode;
  /** What the action is about, on the left, for example a price and a date. */
  summary?: ReactNode;
  /** The accessible name of the bar. Default "Actions". */
  label?: string;
  /** `sticky` pins the bar to the bottom of its scroll area and hides it from lg up. `static` draws it in the page, for a demo. Default "sticky". */
  position?: "sticky" | "static";
  /** `raised` is the phone bar: padded, white at 90% over a blur, with a raise shadow, hidden from lg up when sticky. `plain` is a save bar for a form column: no side padding, 72px tall (80px from 1024px), a hairline on top only, no shadow and no blur, and it stays visible at every width. */
  variant?: "raised" | "plain";
};

/**
 * The phone action bar under a detail page: a summary on the left and one
 * action on the right, white at 90% over a blur, with a raise shadow. It hides
 * from 1024px up, where the page has a booking card instead. Server component.
 */
export default function ActionBar({ children, summary, label = "Actions", position = "sticky", variant = "raised" }: ActionBarProps) {
  return (
    <section
      aria-label={label}
      className={
        variant === "plain"
          ? `flex min-h-18 items-center justify-between gap-3 border-t border-neutral-150 bg-paper py-3 lg:min-h-20 lg:py-4 ${position === "sticky" ? "sticky bottom-0 z-40" : ""}`
          : `flex items-center justify-between gap-4 border-t border-neutral-150 bg-paper/90 p-4 shadow-raise backdrop-blur-sm ${position === "sticky" ? "sticky bottom-0 z-40 lg:hidden" : ""}`
      }
    >
      {summary ? <div className="min-w-0 flex-1">{summary}</div> : null}
      <div className="shrink-0">{children}</div>
    </section>
  );
}
