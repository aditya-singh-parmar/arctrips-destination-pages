import { ChevronRight, Plus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Skeleton } from "../feedback-and-status";
import type { Photo } from "../lib/types";
import Avatar from "./Avatar";

export type PersonRowProps = {
  name: string;
  /** One line under the name, for example "Partial access, since 18 Aug 2026". */
  meta?: ReactNode;
  photo?: Photo;
  /**
   * `person` is the white row with a hairline: an avatar or initials. `invite` is the azure-tinted row with a paper circle and an icon
   * in the avatar spot, the "add someone" row. Without `onSelect` or `href`, an invite row is a static callout whose meta wraps (an empty state with a button in the trailing slot).
   */
  variant?: "person" | "invite";
  /** The icon in an invite row's circle. Default Plus. */
  icon?: LucideIcon;
  /** Badges and small buttons at the right. Buttons here stay clickable when the row is a target. */
  trailing?: ReactNode;
  /** A right chevron after the trailing slot, for a row that opens something. */
  chevron?: boolean;
  /** The whole row is one target that runs this. A client parent must supply it. */
  onSelect?: () => void;
  /** The whole row is one link. */
  href?: string;
  /** Fires when the pointer or keyboard focus enters (true) or leaves (false) the row. Use it to light up what the person relates to, for example their column in a ComparisonTable. */
  onActiveChange?: (active: boolean) => void;
  /** Below 560px of row width the trailing slot moves under the text, for a trailing slot that holds a badge and buttons. Default false. */
  stackTrailing?: boolean;
  /** Person rows only. The person has not accepted yet: their initials sit on a warning tint, as the Invited badge does. Default false. */
  invited?: boolean;
};

const rowBase = "group relative flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-card px-3 py-2 transition duration-150 ease-arc";

/** The overlay on the name that makes the whole row the target, and carries the focus ring. */
const target =
  "block max-w-full truncate rounded-card text-left outline-none after:absolute after:inset-0 after:rounded-card after:transition after:duration-150 after:ease-arc focus-visible:after:inset-ring-2 focus-visible:after:inset-ring-azure-600 focus-visible:after:ring-3 focus-visible:after:ring-azure-600/50";

const personRest = "bg-paper ring-1 ring-neutral-900/10";
const personLive = "hover:bg-neutral-50 hover:ring-transparent hover:inset-ring-1 hover:inset-ring-neutral-300 active:bg-neutral-100";
const inviteRest = "bg-azure-100 inset-ring-2 inset-ring-azure-300";
const inviteLive = "hover:bg-azure-200 hover:inset-ring-azure-400 active:bg-azure-250";

/**
 * One person in a list: avatar, name, a meta line, a trailing slot and an optional chevron. Give it `onSelect` or `href` and the whole row
 * is the target, with a designed hover, press and focus. Put rows in a `ul`; PersonRow renders the `li`.
 */
export default function PersonRow({ name, meta, photo, variant = "person", icon, trailing, chevron = false, onSelect, href, onActiveChange, stackTrailing = false, invited = false }: PersonRowProps) {
  const live = Boolean(onSelect || href);
  const invite = variant === "invite";
  const Icon = icon ?? Plus;
  const state = invite ? `${inviteRest} ${live ? inviteLive : ""}` : `${personRest} ${live ? personLive : ""}`;
  const nameClass = "text-control font-semibold text-heading";
  return (
    <li className="@container flex min-w-0 list-none">
      <div
        onMouseEnter={onActiveChange ? () => onActiveChange(true) : undefined}
        onMouseLeave={onActiveChange ? () => onActiveChange(false) : undefined}
        onFocus={onActiveChange ? () => onActiveChange(true) : undefined}
        onBlur={onActiveChange ? (event) => (event.currentTarget.contains(event.relatedTarget) ? undefined : onActiveChange(false)) : undefined}
        className={`${rowBase} ${state}`}
      >
        {invite ? (
          <span aria-hidden="true" className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-paper text-azure-700 shadow-lift ${stackTrailing ? "@max-person:self-start" : ""}`}>
            <Icon size={20} strokeWidth={2} />
          </span>
        ) : (
          <span className={`inline-flex shrink-0 ${stackTrailing ? "@max-person:self-start" : ""}`}>
            <Avatar name={name} photo={photo} size="xl" tone={invited ? "invited" : "default"} />
          </span>
        )}
        <div className={`flex min-w-0 flex-1 items-center gap-2 ${stackTrailing ? "@max-person:flex-col @max-person:items-start" : ""}`}>
          <div className="flex min-w-0 flex-1 flex-col self-stretch justify-center">
            {href ? (
              <Link href={href} title={name} className={`${nameClass} ${target}`}>
                {name}
              </Link>
            ) : onSelect ? (
              <button type="button" onClick={onSelect} title={name} className={`${nameClass} ${target}`}>
                {name}
              </button>
            ) : (
              <span title={name} className={`${nameClass} truncate`}>
                {name}
              </span>
            )}
            {meta ? <span className={`text-control ${invite ? "text-azure-800" : "text-neutral-600"} ${live || !invite ? "truncate" : ""}`}>{meta}</span> : null}
          </div>
          {trailing ? <div className="relative z-10 flex shrink-0 flex-wrap items-center justify-end gap-2 @max-person:justify-start">{trailing}</div> : null}
        </div>
        {chevron ? (
          <ChevronRight size={16} strokeWidth={2} aria-hidden="true" className={`shrink-0 text-neutral-500 transition duration-150 ease-arc ${live ? "group-hover:translate-x-0.5 group-hover:text-navy" : ""}`} />
        ) : null}
      </div>
    </li>
  );
}

/** The loading row: a circle and two lines in the row's own height. */
export function PersonRowSkeleton() {
  return (
    <li aria-hidden="true" className="flex min-h-16 min-w-0 list-none items-center gap-3 rounded-card bg-paper px-3 py-2 ring-1 ring-neutral-900/10">
      <div className="size-11 shrink-0">
        <Skeleton shape="circle" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton width="1/3" />
        <Skeleton width="1/2" />
      </div>
    </li>
  );
}
