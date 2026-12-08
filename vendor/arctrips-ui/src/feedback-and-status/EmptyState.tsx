import { CircleAlert, Inbox, RotateCcw, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../buttons-and-links";

export type EmptyStateTone = "empty" | "error";
export type EmptyStateSize = "md" | "sm";

export type EmptyStateProps = {
  tone?: EmptyStateTone;
  /** Defaults to Inbox for empty and CircleAlert for error. */
  icon?: LucideIcon;
  title: string;
  body: string;
  /** The next step, usually a primary Button. */
  action?: ReactNode;
  /** Error tone only: renders an outline "Try again" button. */
  onRetry?: () => void;
  /** sm drops the icon plate and tightens the padding. */
  size?: EmptyStateSize;
};

const defaultIcon: Record<EmptyStateTone, LucideIcon> = { empty: Inbox, error: CircleAlert };
const sizeClass: Record<EmptyStateSize, string> = { md: "p-6", sm: "p-4" };

/**
 * The block shown when a list has nothing to show or failed to load. A dashed
 * hairline on paper, never red: the error tone differs by glyph and by
 * announcing itself. It offers "Try again" when onRetry is passed.
 * Server-compatible: onRetry must come from a client parent.
 */
export default function EmptyState({ tone = "empty", icon, title, body, action, onRetry, size = "md" }: EmptyStateProps) {
  const Icon = icon ?? defaultIcon[tone];
  const retry = tone === "error" && onRetry;
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={["flex w-full flex-col items-center gap-4 rounded-card border border-dashed border-neutral-150 bg-paper text-center", sizeClass[size]].join(" ")}
    >
      {size === "md" ? (
        <span className="flex size-8 items-center justify-center rounded-control bg-neutral-50 text-neutral-900">
          <Icon size={16} strokeWidth={2} aria-hidden="true" />
        </span>
      ) : null}
      <div className="flex max-w-96 flex-col items-center gap-2">
        <h3 className="text-control font-medium text-neutral-900">{title}</h3>
        <p className="text-control leading-relaxed text-neutral-600">{body}</p>
      </div>
      {action || retry ? (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {retry ? (
            <Button variant="outline" iconStart={RotateCcw} onClick={onRetry}>
              Try again
            </Button>
          ) : null}
          {action}
        </div>
      ) : null}
    </div>
  );
}
