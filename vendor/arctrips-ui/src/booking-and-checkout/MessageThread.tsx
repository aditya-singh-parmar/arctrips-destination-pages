"use client";

import { CircleAlert, Info, Send } from "lucide-react";
import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button, IconButton } from "../buttons-and-links";
import { Avatar } from "../data-display";
import MessageBubble from "./MessageBubble";
import { EmptyState, Skeleton, Spinner } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { formatDate, formatTime } from "../lib/format";
import type { Message } from "../lib/types";

export type ThreadMessage = Message & {
  delivery?: "sending" | "sent" | "failed";
  /** A line under the message, for example "Sent automatically, check in reminder". It comes from the caller. */
  note?: string;
  /** A line under the message, for example "Read by Mara". It comes from the caller. */
  readBy?: string;
};

export type MessageThreadProps = {
  messages: ThreadMessage[];
  /** Whose side the thread is read from. Their messages sit on the right. */
  viewer: "guest" | "host";
  /** The person on the other side, for example "Mara Lindqvist". */
  otherName: string;
  /** Hands the text to the caller. Nothing is sent from here. */
  onSend: (body: string) => void;
  onRetryMessage?: (id: string) => void;
  state?: DataState;
  onRetry?: () => void;
  maxLength?: number;
  /** The id of the first message the viewer has not read. A "New messages" rule draws above it. */
  newFromId?: string;
  /** Replaces the built-in composer, for a shell that pins its own above the safe area. */
  composer?: ReactNode;
  /** Fills the height of the parent: the log scrolls and the composer stays at the foot. */
  fill?: boolean;
  /** The line under the last message of a run. `name-time` is "Mara, 4:12 pm" (default). `time` is the time only, for a thread with one other person. */
  meta?: "name-time" | "time";
};

const firstName = (name: string) => name.split(" ")[0];
const dayOf = (message: Message) => message.sentAt.slice(0, 10);
/** The meta line reads the hint colour: neutral-600, and neutral-500 in the host scope. */
const metaLine = "text-control text-hint";

/** A rule, a 14px label and a rule. Used for the day and for "New messages". */
function Rule({ label, tone = "neutral" }: { label: string; tone?: "neutral" | "new" }) {
  const line = tone === "new" ? "bg-azure-600" : "bg-neutral-150";
  return (
    <li className="flex items-center gap-4 py-2">
      <span aria-hidden="true" className={["h-px flex-1", line].join(" ")} />
      <span className={["text-control font-medium", tone === "new" ? "text-azure-700" : "text-neutral-600"].join(" ")}>{label}</span>
      <span aria-hidden="true" className={["h-px flex-1", line].join(" ")} />
    </li>
  );
}

function DeliveryLine({ message, onRetryMessage }: { message: ThreadMessage; onRetryMessage?: (id: string) => void }) {
  if (message.delivery === "sending") {
    return (
      <span className={["inline-flex items-center gap-2", metaLine].join(" ")}>
        <Spinner size={16} tone="current" label="Sending" />
        <span aria-hidden="true">Sending</span>
      </span>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-2 text-control">
      <span className="inline-flex items-center gap-1 text-error-700">
        <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        Not sent.
      </span>
      <Button variant="ghost" size="sm" onClick={() => onRetryMessage?.(message.id)}>
        Try again
      </Button>
    </span>
  );
}

const skeletonRows = [
  { key: "a", side: "self-start w-3/4" },
  { key: "b", side: "self-end w-1/2" },
  { key: "c", side: "self-start w-1/2" },
] as const;

/**
 * A conversation between a guest and a host, with system notes and a
 * composer. Runs of messages from one person share one "Name, time" line and
 * one avatar; day rules and a "New messages" rule split the log. New messages
 * are announced through the log region. Times come from formatTime and days
 * from formatDate. The composer is one row: Enter sends, Shift plus Enter
 * starts a new line. Client component.
 */
export default function MessageThread({
  messages,
  viewer,
  otherName,
  onSend,
  onRetryMessage,
  state = "ready",
  onRetry,
  maxLength = 2000,
  newFromId,
  composer,
  fill = false,
  meta = "name-time",
}: MessageThreadProps) {
  const scroller = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!fill || !scroller.current) return;
    scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [fill, messages.length]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | undefined>();
  const fieldId = useId();
  const other = firstName(otherName);

  function send() {
    const body = draft.trim();
    if (!body) {
      setError("Write a message first.");
      return;
    }
    setError(undefined);
    onSend(body);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    if (!event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  let log: ReactNode;
  if (state === "loading") {
    log = (
      <div aria-busy="true" className="flex flex-col gap-4">
        <p className="sr-only">Loading messages</p>
        {skeletonRows.map((row) => (
          <div key={row.key} className={row.side}>
            <Skeleton shape="block" height={16} />
          </div>
        ))}
      </div>
    );
  } else if (state === "error") {
    log = <EmptyState tone="error" title="Messages did not load" body="Nothing was lost. Anything you typed is still in the box below." onRetry={onRetry} />;
  } else if (state === "empty" || messages.length === 0) {
    log = <EmptyState title="No messages yet" body={`Ask ${other} about check in, parking or the tide times.`} />;
  } else {
    log = (
      <ol role="log" aria-live="polite" aria-label="Messages" className="flex flex-col gap-1">
        {messages.map((message, index) => {
          const previous = messages[index - 1];
          const next = messages[index + 1];
          const newDay = !previous || dayOf(previous) !== dayOf(message);
          const rules = (
            <>
              {newDay ? <Rule label={formatDate(message.sentAt)} /> : null}
              {message.id === newFromId ? <Rule tone="new" label="New messages" /> : null}
            </>
          );
          if (message.from === "system") {
            return (
              <Fragment key={message.id}>
                {rules}
                <li className="inline-flex items-center gap-2 self-center py-2 text-center text-control text-neutral-600">
                  <Info size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                  {message.body}
                </li>
              </Fragment>
            );
          }
          const mine = message.from === viewer;
          const startsRun =
            !previous || previous.from !== message.from || previous.author !== message.author || dayOf(previous) !== dayOf(message) || message.id === newFromId;
          const endsRun =
            !next || next.from !== message.from || next.author !== message.author || dayOf(next) !== dayOf(message) || next.id === newFromId;
          const time = formatTime(message.sentAt.slice(11, 16));
          const trouble = message.delivery === "sending" || message.delivery === "failed";
          const lines = (
            <>
              {trouble ? <DeliveryLine message={message} onRetryMessage={onRetryMessage} /> : null}
              {!trouble && endsRun ? <span className={[metaLine, "tabular-nums"].join(" ")}>{meta === "time" ? time : `${firstName(message.author)}, ${time}`}</span> : null}
              {!trouble && message.readBy ? <span className={metaLine}>{message.readBy}</span> : null}
              {message.note ? <span className={metaLine}>{message.note}</span> : null}
            </>
          );
          return (
            <Fragment key={message.id}>
              {rules}
              {mine ? (
                <li className={["flex max-w-11/12 flex-col items-end gap-1 self-end sm:max-w-128", startsRun && index > 0 ? "mt-3" : ""].join(" ")}>
                  <MessageBubble side="mine">{message.body}</MessageBubble>
                  {lines}
                </li>
              ) : (
                <li className={["flex max-w-11/12 items-end gap-2 self-start sm:max-w-128", startsRun && index > 0 ? "mt-3" : ""].join(" ")}>
                  <span className="size-8 shrink-0">{endsRun ? <Avatar name={message.author} size="sm" /> : null}</span>
                  <div className="flex min-w-0 flex-col items-start gap-1">
                    <MessageBubble side="theirs">{message.body}</MessageBubble>
                    {lines}
                  </div>
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    );
  }

  const remaining = maxLength - draft.length;
  const counting = draft.length >= maxLength * 0.9;
  const defaultComposer = (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={fieldId} className="sr-only">{`Message to ${other}`}</label>
          <textarea
            id={fieldId}
            rows={1}
            maxLength={maxLength}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (error) setError(undefined);
            }}
            onKeyDown={onKeyDown}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${fieldId}-hint`}
            className="field-sizing-content max-h-40 min-h-composer-h w-full resize-none rounded-card border border-neutral-200 bg-paper px-composer-x py-composer-y text-body text-content outline-none focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50 aria-invalid:border-error-600 aria-invalid:bg-error-100 md:text-control"
          />
        </div>
        <IconButton icon={Send} label="Send message" variant="secondary" size="md" onClick={send} />
      </div>
      <div className="flex items-start justify-between gap-4">
        <p id={`${fieldId}-hint`} className={[metaLine, "pointer-coarse:hidden"].join(" ")}>
          Enter sends, Shift plus Enter starts a new line.
        </p>
        {counting ? (
          <p className={[metaLine, "ml-auto tabular-nums"].join(" ")} aria-live="polite">{`${remaining} left`}</p>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="flex items-center gap-1 text-control text-error-700">
          <CircleAlert size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );

  return (
    <div className={fill ? "flex h-full min-h-0 flex-1 flex-col gap-4" : "flex flex-col gap-6"}>
      <div ref={fill ? scroller : undefined} className={fill ? "min-h-0 flex-1 overflow-y-auto overscroll-contain pr-2" : ""}>{log}</div>
      <div className="shrink-0">{composer ?? defaultComposer}</div>
    </div>
  );
}
