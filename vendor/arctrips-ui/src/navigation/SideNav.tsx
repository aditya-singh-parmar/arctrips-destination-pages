"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useId, type ReactNode } from "react";
import NavAnchor from "./NavAnchor";
import RailTooltip from "./RailTooltip";
import { currentHref, type NavGroup, type NavItem } from "./nav-utils";

export type { NavGroup, NavItem };

export type SideNavProps = {
  groups: NavGroup[];
  /** The path of the current page. The matching item is marked as current. */
  activeHref: string;
  /**
   * `rail` is the 248px portal rail: a right hairline, full height, collapsible to 80px.
   * `plain` is a bare list 248px wide from lg up, for the docs sidebar and the mobile menu. Default "rail".
   */
  frame?: "rail" | "plain";
  /** `rail` frame only. The ground: `paper` (white, default) or `subtle` (neutral-50, the 1.4.0 look). */
  tone?: "paper" | "subtle";
  /** `rail` frame only. `header` puts the rail under a 64px header: it sticks at top-16 and fills the screen below it. Default "none" (sticks at the top). */
  inset?: "none" | "header";
  /** Stay in view while the page scrolls. Default true for `plain` (below the 64px header from lg up) and for `rail` with `inset="header"`, false for other rails. */
  sticky?: boolean;
  /** The accessible name of the navigation. Default "Sections". */
  label?: string;
  /** In-page links listed under the current item, for example the sections of the current page. */
  subItems?: NavItem[];
  /** The sub item in view. It takes the azure text and aria-current="location". */
  activeSubHref?: string;
  /** `rail` frame only. Shrinks the rail to 80px of icons with tooltips. Every item needs an icon. */
  collapsed?: boolean;
  /** `rail` frame only. When set, a toggle shows, placed by `togglePlacement`. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * `rail` frame only. `edge` is a 44px round button on the rail's right edge (default).
   * `footer` is a 64px "Collapse sidebar" or "Expand sidebar" row at the bottom of the rail, with a hairline above.
   */
  togglePlacement?: "edge" | "footer";
  /** `lg` sets rows in 17px, for the mobile menu. Default "md" (14px). */
  size?: "md" | "lg";
  /** Below the groups, inside the rail, for example the signed-in host chip. */
  footer?: ReactNode;
};

const plainStickyClass = "lg:sticky lg:top-16 lg:max-h-screen lg:overflow-y-auto lg:px-1 lg:py-8 lg:pb-24";

const itemBase = "relative flex min-h-tap items-center gap-3 rounded-control px-3 font-medium transition-colors duration-150 ease-arc";
const itemRest = "text-neutral-900 hover:bg-azure-100 hover:text-azure-800 active:bg-azure-200";
const itemCurrent = "bg-azure-100 text-azure-800";

/** The rail rows: 16px side padding in both widths, so icons never move; hover is neutral-50. */
const railBase = "relative flex min-h-tap items-center gap-3 rounded-control px-nav-x font-semibold whitespace-nowrap transition-colors duration-150 ease-arc";
const railRest = "text-neutral-700 hover:bg-neutral-50 hover:text-navy active:bg-azure-100";
const groundClass = { paper: "bg-paper", subtle: "bg-neutral-50" } as const;
const ringClass = { paper: "ring-paper", subtle: "ring-neutral-50" } as const;

const subBase = "flex min-h-9 items-center rounded-control px-3 text-control-sm transition-colors duration-150 ease-arc";
const subRest = "font-normal text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 active:bg-azure-100 active:text-azure-700";
const subCurrent = "font-semibold text-azure-700";

/** The amber pill for a count that needs the reader. A neutral count is plain text; the host scope gives it the 24px pill box of the host rail. */
function Badge({ item, collapsed, ring }: { item: NavItem; collapsed: boolean; ring: "paper" | "subtle" }) {
  if (!item.badge) return null;
  const spoken = item.badgeLabel ?? item.badge;
  if (collapsed) {
    return <span aria-hidden="true" className={`absolute -top-1 -right-1 size-2.5 rounded-full ring-2 ${ringClass[ring]} ${item.attention ? "bg-warning-fill" : "bg-neutral-600"}`} />;
  }
  return (
    <span aria-live="polite" className={item.attention ? "inline-flex min-h-6 min-w-6 items-center justify-center rounded-full bg-warning-fill px-count-attn-x text-control-sm leading-count font-semibold text-content tabular-nums" : "inline-flex min-h-count min-w-count items-center justify-center px-count-x text-control-sm leading-count font-count text-neutral-600 tabular-nums"}>
      <span aria-hidden="true">{item.badge}</span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}

/**
 * The vertical, grouped list of links used as the portal rail, the docs
 * sidebar and the mobile menu. Items carry an icon and a count that can ask for
 * attention. The `rail` frame collapses to 80px of icons that stay where they
 * are, with tooltips and dot badges. Client component.
 */
export default function SideNav({
  groups,
  activeHref,
  frame = "rail",
  tone = "paper",
  inset = "none",
  sticky,
  label = "Sections",
  subItems,
  activeSubHref,
  collapsed = false,
  onCollapsedChange,
  togglePlacement = "edge",
  size = "md",
  footer,
}: SideNavProps) {
  const baseId = useId();
  const current = currentHref(groups, activeHref);
  const rail = frame === "rail";
  const iconOnly = rail && collapsed;
  const stick = sticky ?? (rail ? inset === "header" : true);
  const textClass = size === "lg" ? "text-body leading-ctrl" : "text-control";
  const rowBase = rail ? railBase : itemBase;
  const rowRest = rail ? railRest : itemRest;

  const list = groups.map((group, index) => {
    const headingId = `${baseId}-group-${index}`;
    return (
      <div key={group.label} className="flex flex-col gap-2">
        <p id={headingId} className={iconOnly || group.hideLabel ? "sr-only" : "px-3 text-control font-medium text-neutral-600"}>
          {group.label}
        </p>
        <ul aria-labelledby={headingId} className="flex flex-col gap-1">
          {group.items.map((item) => {
            const isCurrent = item.href === current;
            const Icon = item.icon;
            const spoken = item.badge ? `${item.label}, ${item.badgeLabel ?? item.badge}` : item.label;
            const link = (
              <NavAnchor
                href={item.href}
                current={isCurrent ? "page" : undefined}
                className={`${rowBase} ${textClass} ${isCurrent ? itemCurrent : rowRest} ${iconOnly ? "w-full" : "w-full justify-between"}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  {Icon ? (
                    <span className="relative inline-flex shrink-0">
                      <Icon size={20} strokeWidth={2} aria-hidden="true" />
                      {iconOnly ? <Badge item={item} collapsed ring={tone} /> : null}
                    </span>
                  ) : null}
                  <span className={iconOnly ? "sr-only" : rail ? "truncate" : undefined}>{iconOnly ? spoken : item.label}</span>
                </span>
                {iconOnly ? null : <Badge item={item} collapsed={false} ring={tone} />}
              </NavAnchor>
            );
            return (
              <li key={item.href}>
                <RailTooltip enabled={iconOnly} content={spoken}>
                  {link}
                </RailTooltip>
                {isCurrent && subItems && subItems.length > 0 && !iconOnly ? (
                  <ul aria-label={`On ${item.label}`} className="mt-1 mb-2 ml-6 flex flex-col border-l border-neutral-150 pl-2">
                    {subItems.map((sub) => {
                      const isActiveSub = sub.href === activeSubHref;
                      return (
                        <li key={sub.href}>
                          <NavAnchor href={sub.href} current={isActiveSub ? "location" : undefined} className={`${subBase} ${isActiveSub ? subCurrent : subRest}`}>
                            {sub.label}
                          </NavAnchor>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    );
  });

  if (!rail) {
    return (
      <nav aria-label={label} className={["flex w-full flex-col gap-8 lg:w-sidebar", stick ? plainStickyClass : ""].filter(Boolean).join(" ")}>
        {list}
        {footer}
      </nav>
    );
  }

  const stickClass = stick ? (inset === "header" ? "sticky top-16 h-below-header self-start" : "sticky top-0 h-screen self-start") : "h-full";
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <div className={`relative shrink-0 transition-all duration-220 ease-arc motion-reduce:transition-none ${iconOnly ? "w-20" : "w-sidebar"} ${stickClass}`}>
      <nav aria-label={label} className={`flex h-full flex-col overflow-hidden border-r border-neutral-150 ${groundClass[tone]}`}>
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-x-hidden overflow-y-auto px-3 pt-4 pb-4">
          {list}
          {footer ? <div className="mt-auto">{footer}</div> : null}
        </div>
        {onCollapsedChange && togglePlacement === "footer" ? (
          <RailTooltip enabled={iconOnly} content={toggleLabel}>
            <button
              type="button"
              aria-expanded={!collapsed}
              aria-label={toggleLabel}
              onClick={() => onCollapsedChange(!collapsed)}
              className={`flex min-h-16 w-full shrink-0 items-center border-t border-neutral-150 px-3 text-left text-control font-semibold whitespace-nowrap text-neutral-700 transition-colors duration-150 ease-arc hover:bg-neutral-50 hover:text-navy active:bg-azure-100 ${groundClass[tone]}`}
            >
              <span className="flex items-center gap-3 px-nav-x">
                <ToggleIcon size={20} strokeWidth={2} aria-hidden="true" className="shrink-0" />
                <span aria-hidden="true" className={iconOnly ? "sr-only" : undefined}>
                  {toggleLabel}
                </span>
              </span>
            </button>
          </RailTooltip>
        ) : null}
      </nav>
      {onCollapsedChange && togglePlacement === "edge" ? (
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-label={toggleLabel}
          onClick={() => onCollapsedChange(!collapsed)}
          className="absolute top-6 -right-6 z-10 inline-flex size-tap items-center justify-center rounded-full border border-neutral-150 bg-paper text-neutral-900 shadow-lift transition-colors duration-150 ease-arc hover:bg-neutral-50 active:bg-azure-100"
        >
          <ToggleIcon size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
