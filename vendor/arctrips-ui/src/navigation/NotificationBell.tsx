import { Bell } from "lucide-react";
import type { ComponentPropsWithRef } from "react";

export type NotificationBellProps = Omit<ComponentPropsWithRef<"button">, "children" | "className" | "type"> & {
  /** Unread notifications. Zero shows no count. Above 99 the count reads 99+. */
  count: number;
};

/**
 * The header bell: a 44px ghost pill with an unread count on its corner. The
 * name announces the count. It takes the trigger props of a Popover, so
 * `<NotificationBell count={3} {...trigger} />` opens a NotificationPanel.
 * Server component.
 */
export default function NotificationBell({ count, ...rest }: NotificationBellProps) {
  const shown = count > 99 ? "99+" : String(count);
  const name = count > 0 ? `Notifications, ${count} unread` : "Notifications";
  return (
    <button
      type="button"
      aria-label={name}
      {...rest}
      className="relative inline-flex size-tap shrink-0 items-center justify-center rounded-full text-neutral-900 transition-colors duration-150 ease-arc hover:bg-azure-100 hover:text-azure-800 active:bg-azure-200 aria-expanded:bg-azure-100 aria-expanded:text-azure-800"
    >
      <Bell size={20} strokeWidth={2} aria-hidden="true" />
      {count > 0 ? (
        <span
          aria-hidden="true"
          className="absolute top-1 right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-azure-600 px-1 text-control-sm leading-none font-medium text-paper tabular-nums ring-2 ring-paper"
        >
          {shown}
        </span>
      ) : null}
    </button>
  );
}
