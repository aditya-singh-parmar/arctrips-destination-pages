import type { LucideIcon } from "lucide-react";
import { Avatar } from "../data-display";
import type { Photo } from "../lib/types";
import NavAnchor from "./NavAnchor";

export type NotificationItem = {
  id: string;
  title: string;
  /** Up to two lines show. */
  body?: string;
  /** Written by the caller, for example "9:40" or "2 days ago". */
  time: string;
  unread: boolean;
  /** Where the row goes. Without it the row is plain text. */
  href?: string;
  /** A 40px icon disc. */
  icon?: LucideIcon;
  /** A 40px avatar. Wins over icon. */
  person?: { name: string; photo?: Photo };
  /** Up to two 44px pills under the text, for example Accept and Decline. */
  actions?: { label: string; onClick?: () => void; href?: string }[];
};

export type NotificationRowProps = {
  item: NotificationItem;
  /** Makes the unread dot a button named Mark as read. Without it the dot is a plain marker. */
  onMarkRead?: (id: string) => void;
};

const actionClass =
  "relative z-10 inline-flex min-h-tap items-center rounded-full border border-neutral-150 bg-paper px-4 text-control font-medium text-neutral-900 transition-colors duration-150 ease-arc hover:bg-neutral-50 active:bg-azure-100";

/**
 * One notification in a flush list. Unread rows take an azure-100 wash and an
 * azure-600 dot inside a 44px target. The title is the link and its hit area
 * stretches over the row. Server component.
 */
export default function NotificationRow({ item, onMarkRead }: NotificationRowProps) {
  const Icon = item.icon;
  const title = item.href ? (
    <NavAnchor href={item.href} className="text-control after:absolute after:inset-0">
      {item.title}
    </NavAnchor>
  ) : (
    <span className="text-control">{item.title}</span>
  );
  return (
    <div className={`relative flex items-start gap-3 border-b border-neutral-150 p-3 transition-colors duration-150 ease-arc ${item.unread ? "bg-azure-100" : "bg-paper hover:bg-neutral-50"}`}>
      {item.person ? (
        <Avatar name={item.person.name} photo={item.person.photo} size="md" />
      ) : Icon ? (
        <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-paper text-azure-800 ring-1 ring-neutral-900/10">
          <Icon size={20} strokeWidth={2} />
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={`text-neutral-900 ${item.unread ? "font-semibold" : "font-medium"}`}>{title}</p>
        {item.body ? <p className="line-clamp-2 text-control text-neutral-600">{item.body}</p> : null}
        <p className="text-control-sm text-neutral-600 tabular-nums">{item.time}</p>
        {item.actions && item.actions.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-2">
            {item.actions.slice(0, 2).map((action) =>
              action.href ? (
                <NavAnchor key={action.label} href={action.href} className={actionClass}>
                  {action.label}
                </NavAnchor>
              ) : (
                <button key={action.label} type="button" onClick={action.onClick} className={actionClass}>
                  {action.label}
                </button>
              ),
            )}
          </div>
        ) : null}
      </div>
      {item.unread ? (
        onMarkRead ? (
          <button
            type="button"
            aria-label={`Mark as read: ${item.title}`}
            onClick={() => onMarkRead(item.id)}
            className="relative z-10 -mt-3 -mr-3 inline-flex size-tap shrink-0 items-center justify-center rounded-full transition-colors duration-150 ease-arc hover:bg-azure-200 active:bg-azure-250"
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-azure-600" />
          </button>
        ) : (
          <span className="-mt-3 -mr-3 inline-flex size-tap shrink-0 items-center justify-center">
            <span aria-hidden="true" className="size-2 rounded-full bg-azure-600" />
            <span className="sr-only">Unread</span>
          </span>
        )
      ) : null}
    </div>
  );
}
