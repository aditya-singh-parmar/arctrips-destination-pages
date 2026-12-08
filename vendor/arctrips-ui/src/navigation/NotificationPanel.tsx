"use client";

import { useState } from "react";
import { Skeleton } from "../feedback-and-status";
import NavAnchor from "./NavAnchor";
import NotificationRow, { type NotificationItem } from "./NotificationRow";

export type NotificationGroup = { label: string; items: NotificationItem[] };

export type NotificationPanelProps = {
  /** Day groups, newest first. The group label is sentence case, for example "Today". */
  groups: NotificationGroup[];
  onMarkAllRead?: () => void;
  onMarkRead?: (id: string) => void;
  /** The footer link, for example "See everything (12 more)". */
  seeAll?: { label: string; href: string };
  /** A shortcut to the other side of a dual account, for example "Guest notifications". */
  otherSide?: { label: string; href: string };
  loading?: boolean;
  /** Says what failed and what to do. Replaces the list. */
  error?: string;
  /** Controlled filter. Leave it out and the panel keeps its own. */
  filter?: "all" | "unread";
  onFilterChange?: (filter: "all" | "unread") => void;
};

const filterClass = "inline-flex min-h-tap items-center rounded-full px-3 text-control font-medium transition-colors duration-150 ease-arc";
const textButton = "inline-flex min-h-tap items-center rounded-full px-3 text-control font-medium text-azure-600 transition-colors duration-150 ease-arc hover:bg-azure-100 hover:text-azure-800 active:bg-azure-200";

/**
 * The body of the notification disclosure: a header with Mark all read and an
 * All or Unread filter, day groups of NotificationRow, and a footer. Put it in
 * a Popover with width lg, flush and role region, opened from a
 * NotificationBell. 400px wide, 520px at most. Client component.
 */
export default function NotificationPanel({ groups, onMarkAllRead, onMarkRead, seeAll, otherSide, loading = false, error, filter, onFilterChange }: NotificationPanelProps) {
  const [inner, setInner] = useState<"all" | "unread">("all");
  const active = filter ?? inner;
  const choose = (next: "all" | "unread") => {
    if (filter === undefined) setInner(next);
    onFilterChange?.(next);
  };
  const shown = groups
    .map((group) => ({ ...group, items: active === "unread" ? group.items.filter((item) => item.unread) : group.items }))
    .filter((group) => group.items.length > 0);
  const unread = groups.reduce((sum, group) => sum + group.items.filter((item) => item.unread).length, 0);

  return (
    <div className="flex max-h-130 flex-col bg-paper">
      <div className="flex flex-col gap-2 border-b border-neutral-150 p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-body font-medium text-neutral-900">Notifications</h2>
          {onMarkAllRead ? (
            <button type="button" onClick={onMarkAllRead} disabled={unread === 0} className={`${textButton} disabled:pointer-events-none disabled:opacity-50`}>
              Mark all read
            </button>
          ) : null}
        </div>
        <div role="group" aria-label="Show" className="flex gap-1">
          {(["all", "unread"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={active === value}
              onClick={() => choose(value)}
              className={`${filterClass} ${active === value ? "bg-azure-100 text-azure-800" : "text-neutral-900 hover:bg-neutral-50 active:bg-azure-100"}`}
            >
              {value === "all" ? "All" : "Unread"}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div role="status" aria-label="Loading notifications" className="p-3">
            <Skeleton lines={4} />
          </div>
        ) : error ? (
          <p role="alert" className="p-4 text-control text-error-700">
            {error}
          </p>
        ) : shown.length === 0 ? (
          <p className="p-6 text-center text-control text-neutral-600">{active === "unread" ? "Nothing unread. You are up to date." : "No notifications yet. Booking updates and messages show here."}</p>
        ) : (
          shown.map((group) => (
            <section key={group.label} aria-label={group.label}>
              <h3 className="sticky top-0 z-20 bg-neutral-50 px-3 py-2 text-control font-semibold text-neutral-600">{group.label}</h3>
              {group.items.map((item) => (
                <NotificationRow key={item.id} item={item} onMarkRead={onMarkRead} />
              ))}
            </section>
          ))
        )}
      </div>
      {seeAll || otherSide ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-150 bg-neutral-50/50 p-3">
          {seeAll ? (
            <NavAnchor href={seeAll.href} className={textButton}>
              {seeAll.label}
            </NavAnchor>
          ) : null}
          {otherSide ? (
            <NavAnchor href={otherSide.href} className={textButton}>
              {otherSide.label}
            </NavAnchor>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
