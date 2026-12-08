import { Check, ChevronRight, CircleAlert, Clock, Minus, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, EmptyState, Skeleton, type DataState, type PlainBadgeTone } from "../feedback-and-status";
import { Caption } from "../typography";
import { formatDate, formatTime } from "../lib/format";

export type TimelineStatus = "done" | "current" | "upcoming";

/** The marker of an interactive row: sent (navy check), next (azure clock), skipped (grey dash), failed (red alert), waiting (an empty grey ring, for a row that is queued but not next). */
export type TimelineMarker = "sent" | "next" | "skipped" | "failed" | "waiting";

/** A Badge on an interactive row, for example Next, Edited, Needs a detail, Skipped or Not sent. A status tone needs an icon, as on Badge. */
export type TimelineBadge = { label: string } & (
  | { tone: "success" | "warning" | "error"; icon: LucideIcon }
  | { tone?: "neutral" | "ocean" | "brand" | "navy" | "outline"; icon?: LucideIcon }
);

export type TimelineEvent = {
  id: string;
  /** ISO date. */
  date: string;
  /** 24-hour time, for example "18:04". */
  time?: string;
  title: string;
  body?: string;
  /** `interactive` only. The colour of the body line: `content` (default) or `muted`, for a line such as "Set up by Owen". */
  bodyTone?: "content" | "muted";
  status: TimelineStatus;
  /** `interactive` only. The marker. Default: done is sent, current and upcoming are next. */
  marker?: TimelineMarker;
  /** `interactive` only. Replaces the date and time line, for example "Sent Sat 3 Oct, 4:12 pm Pacific time". */
  meta?: string;
  /** `interactive` only. Badges after the body line, wrapping with a 4px by 8px gap. */
  badges?: TimelineBadge[];
  /** `interactive` only. Makes the row a button with a chevron at the right edge. */
  onSelect?: () => void;
  /** `interactive` only. Highlights the row, for the one that is open. */
  selected?: boolean;
  /** `interactive` only. Controls beside the chevron, for example a "More" icon button. They stay clear of the row button. */
  actions?: ReactNode;
};

export type TimelineProps = {
  events: TimelineEvent[];
  state?: DataState;
  onRetry?: () => void;
  /** Names the list for assistive tech, for example "Booking history". */
  label: string;
  /** Overrides the empty copy. */
  empty?: { title: string; body: string };
  /** Overrides the error copy. */
  error?: { title: string; body: string };
  /** rail is a vertical line with markers, for a history log. interactive is a 2px line with filled 24px status markers and rows that open (host schedules): name 14.88px in heading colour, the chevron at the right edge, an optional actions slot. ruled is a list with a hairline between rows and a state word on the right, for steps. */
  variant?: "rail" | "ruled" | "interactive";
  /** With ruled, numbers the rows "1.", "2.", for a list of steps. */
  numbered?: boolean;
};

const defaultEmpty = { title: "Nothing has happened yet", body: "Updates to this booking show here as they happen." };
const defaultError = { title: "The history did not load", body: "Nothing was lost. Try again to see every update." };

const markerClass: Record<TimelineStatus, string> = {
  done: "bg-navy",
  current: "bg-azure-600 ring-4 ring-azure-100",
  upcoming: "border-2 border-neutral-300 bg-paper",
};

const titleClass: Record<TimelineStatus, string> = {
  done: "text-neutral-900",
  current: "text-neutral-900",
  upcoming: "text-neutral-600",
};

const ruledMarker: Record<TimelineStatus, string> = {
  done: "border border-neutral-900 bg-neutral-900",
  current: "border border-neutral-900 bg-warning-100",
  upcoming: "border border-neutral-300 bg-paper",
};

const interactiveIcon: Record<TimelineMarker, LucideIcon | null> = { sent: Check, next: Clock, skipped: Minus, failed: CircleAlert, waiting: null };
const interactiveMarker: Record<TimelineMarker, string> = {
  sent: "border-navy bg-navy text-paper",
  next: "border-azure-600 bg-paper text-azure-600",
  skipped: "border-neutral-100 bg-neutral-100 text-neutral-700",
  failed: "border-error-600 bg-error-100 text-error-700",
  waiting: "border-neutral-200 bg-paper text-neutral-600",
};
const markerWord: Record<TimelineMarker, string> = { sent: "Sent", next: "Next", skipped: "Skipped", failed: "Not sent", waiting: "Scheduled" };

const ruledWord: Record<TimelineStatus, string> = { done: "Done", current: "In progress", upcoming: "Not yet" };

const statusWord: Record<TimelineStatus, string> = {
  done: "Completed",
  current: "Next",
  upcoming: "Not yet",
};

function whenLine(event: TimelineEvent): string {
  return event.time ? `${formatDate(event.date)}, ${formatTime(event.time)}` : formatDate(event.date);
}

/** A vertical sequence of dated events. Server-compatible: no hooks. `onSelect` handlers must come from a client parent. */
export default function Timeline({ events, state = "ready", onRetry, label, empty = defaultEmpty, error = defaultError, variant = "rail", numbered = false }: TimelineProps) {
  if (state === "empty") return <EmptyState size="sm" title={empty.title} body={empty.body} />;
  if (state === "error") return <EmptyState size="sm" tone="error" title={error.title} body={error.body} onRetry={onRetry} />;

  if (state === "loading") {
    return (
      <div aria-busy="true">
        <span className="sr-only">Loading {label}</span>
        <ol aria-hidden="true" className="relative ml-2 flex flex-col gap-6 border-l border-neutral-150 pl-6">
          {[0, 1, 2].map((i) => (
            <li key={i} className="relative">
              <span className="absolute top-1 -left-8 size-4 rounded-full bg-neutral-100" />
              <div className="flex flex-col gap-2">
                <Skeleton width="1/4" />
                <Skeleton width="1/2" />
                <Skeleton width="3/4" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (variant === "interactive") {
    return (
      <ol aria-label={label} className="flex flex-col">
        {events.map((event, index) => {
          const marker: TimelineMarker = event.marker ?? (event.status === "done" ? "sent" : "next");
          const Icon = interactiveIcon[marker];
          const last = index === events.length - 1;
          const bodyInk = event.bodyTone === "muted" ? "text-neutral-600" : "text-content";
          const rowText = (
            <>
              <span className="text-control font-semibold text-heading">
                {event.title}
                <span className="sr-only">. {markerWord[marker]}.</span>
              </span>
              <span className="text-control text-neutral-600 tabular-nums">{event.meta ?? whenLine(event)}</span>
              {event.badges?.length ? (
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  {event.body ? <span className={`text-control ${bodyInk}`}>{event.body}</span> : null}
                  {event.badges.map(({ label: badgeLabel, ...badge }) => (
                    <Badge key={badgeLabel} {...(badge as { tone?: PlainBadgeTone; icon?: LucideIcon })}>
                      {badgeLabel}
                    </Badge>
                  ))}
                </span>
              ) : event.body ? (
                <span className={`text-control ${bodyInk}`}>{event.body}</span>
              ) : null}
            </>
          );
          return (
            <li key={event.id} className="relative flex gap-3">
              {last ? null : <span aria-hidden="true" className={`absolute top-8 -bottom-1 left-3 w-0.5 ${marker === "sent" ? "bg-navy" : "bg-neutral-150"}`} />}
              <span aria-hidden="true" className={`relative z-10 mt-2 inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${interactiveMarker[marker]}`}>
                {Icon ? <Icon size={14} strokeWidth={2} /> : null}
              </span>
              <div className="relative min-w-0 flex-1 pb-1">
                {event.onSelect ? (
                  <button
                    type="button"
                    onClick={event.onSelect}
                    className={`group flex min-h-tap w-full flex-col gap-1 rounded-control py-2 pl-2 text-left transition-colors duration-150 ease-arc hover:bg-neutral-50 ${event.selected ? "bg-azure-200" : ""} ${event.actions ? "pr-24" : "pr-8"}`}
                  >
                    {rowText}
                    <ChevronRight size={16} strokeWidth={2} aria-hidden="true" className="absolute top-1/2 right-2 -mt-2 text-neutral-500" />
                  </button>
                ) : (
                  <div className={`flex min-h-tap w-full flex-col gap-1 py-2 pl-2 ${event.actions ? "pr-24" : "pr-8"}`}>{rowText}</div>
                )}
                {event.actions ? <div className="absolute top-0 right-8">{event.actions}</div> : null}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  if (variant === "ruled") {
    return (
      <ol aria-label={label} className="flex flex-col">
        {events.map((event, index) => (
          <li key={event.id} className="flex flex-col gap-2 border-b border-neutral-150 py-3 last:border-b-neutral-900 sm:flex-row sm:items-start sm:gap-4">
            <div className="flex items-start gap-3 sm:w-48 sm:shrink-0">
              <span aria-hidden="true" className={`mt-1 size-3 shrink-0 ${ruledMarker[event.status]}`} />
              <p className={`text-control font-medium ${titleClass[event.status]}`}>{numbered ? `${index + 1}. ${event.title}` : event.title}</p>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1 pl-6 text-control text-neutral-900 sm:pl-0">
              <p className="tabular-nums text-neutral-600">{whenLine(event)}</p>
              {event.body ? <p>{event.body}</p> : null}
            </div>
            <p className="pl-6 text-control font-medium text-neutral-900 sm:pl-0 sm:text-right">{ruledWord[event.status]}</p>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol aria-label={label} className="relative ml-2 flex flex-col gap-6 border-l border-neutral-150 pl-6">
      {events.map((event) => (
        <li key={event.id} className="relative flex flex-col gap-1">
          <span aria-hidden="true" className={`absolute top-1 -left-8 size-4 rounded-full ${markerClass[event.status]}`} />
          <Caption tabular>{whenLine(event)}</Caption>
          <p className={`text-control font-medium ${titleClass[event.status]}`}>
            {event.title}
            <span className="sr-only">. {statusWord[event.status]}.</span>
          </p>
          {event.body ? <p className="text-control text-neutral-900">{event.body}</p> : null}
        </li>
      ))}
    </ol>
  );
}
