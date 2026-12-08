"use client";

import type { LucideIcon } from "lucide-react";
import { useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import NavAnchor from "./NavAnchor";

export type TabItem = {
  id: string;
  label: string;
  /** A number after the label, for example the photo count. */
  count?: number;
  /** A 16px icon before the label. */
  icon?: LucideIcon;
  /** The panel. Not used in link mode. */
  content?: ReactNode;
  disabled?: boolean;
  /** Makes the whole list link tabs: each tab is a page, the current one takes aria-current and there are no panels. */
  href?: string;
};

export type TabsProps = {
  /** Two to six peer panels. */
  tabs: TabItem[];
  /** Controlled selection. Pair it with onChange. */
  value?: string;
  /** Initial selection when uncontrolled. Defaults to the first enabled tab. */
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** The accessible name of the tab list, for example "Listing details". */
  label: string;
  /** `automatic` selects a tab as it takes focus. `manual` waits for Enter or Space. */
  activation?: "automatic" | "manual";
  /** `fill` spreads the tabs across the full width, like Whale's rail. `hug` sizes the track to its tabs. Default "fill". */
  fit?: "fill" | "hug";
  /**
   * `segmented` is the grey group of pills (default). `underline` is a row of text tabs on a hairline,
   * the selected one carrying a 2px azure bar: the host app tab row. It ignores `fit` and `icon`.
   */
  variant?: "segmented" | "underline";
  /** `underline` only. `md` 48px tall with no side padding (page tabs, default), `sm` 44px with 8px sides, `lg` 64px with 8px sides (a panel header), `panel` 56px below 768px and 64px from there, 8px sides (a panel header that shrinks on a phone). */
  size?: "md" | "sm" | "lg" | "panel";
  /** `underline` md only. `roomy` gives each tab 2px sides and an 8px gap before its count, the host reviews tab row. Default `tight`. */
  spacing?: "tight" | "roomy";
  /** Renders only the tab row: no tabpanel, no aria-controls. The page draws the content, keyed on `value`. Default true. */
  panels?: boolean;
  /** `underline` only. `false` draws no hairline under the row. Default true. */
  hairline?: boolean;
  /** `underline` only. Tools on the tab row, for example a search and a sort. From 1024px they sit at the right end of the row, level with the tab line. Below 1024px they stack under the tabs and the hairline runs under them. */
  trailing?: ReactNode;
};

const trackBase = "flex gap-1 overflow-x-auto rounded-card bg-neutral-50 p-1";
const tabBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-control px-3 text-control font-medium whitespace-nowrap transition duration-150 ease-arc";
const tabRest = "text-neutral-900/60 hover:bg-paper/60 hover:text-neutral-900 active:bg-paper";
const tabSelected = "bg-paper text-neutral-900 shadow-lift";
const tabDisabled = "cursor-not-allowed text-neutral-900/60 opacity-50";

/** The underline variant: a hairline under the row, a 2px bar under the selected tab. Square at rest in the host scope; the focus ring rounds to 9px. */
const lineTrack = "flex overflow-x-auto";
const lineSizes = { md: "min-h-12 px-0", sm: "min-h-tap px-2", lg: "min-h-16 px-2", panel: "min-h-14 px-2 md:min-h-16" } as const;
const roomyTab = "gap-tab-roomy-gap px-tab-roomy-x";
const lineBase =
  "-mb-px inline-flex items-center rounded-tab border-b-2 text-control font-semibold whitespace-nowrap transition-colors duration-150 ease-arc focus-visible:-outline-offset-2 focus-visible:rounded-control";
const lineRest = "border-transparent text-neutral-600 hover:text-heading";
const lineSelected = "border-azure-600 text-heading";
const lineDisabled = "cursor-not-allowed border-transparent text-neutral-600 opacity-50";

/**
 * Switches between panels of related content on one page. Follows the WAI-ARIA
 * tabs pattern: roving tab stop, arrow keys, Home and End. Client component.
 */
export default function Tabs({ tabs, value, defaultValue, onChange, label, activation = "automatic", fit = "fill", variant = "segmented", size = "md", spacing = "tight", panels = true, hairline = true, trailing }: TabsProps) {
  const baseId = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const firstEnabled = tabs.find((t) => !t.disabled)?.id ?? tabs[0]?.id;
  const [inner, setInner] = useState(defaultValue ?? firstEnabled);
  // In manual mode the tab stop follows focus until focus leaves the list.
  const [roving, setRoving] = useState<string | null>(null);
  const selected = value ?? inner;
  const stop = roving ?? selected;

  function select(id: string) {
    if (value === undefined) setInner(id);
    onChange?.(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, id: string) {
    const enabled = tabs.filter((t) => !t.disabled);
    const at = enabled.findIndex((t) => t.id === id);
    let next = -1;
    if (event.key === "ArrowRight") next = (at + 1) % enabled.length;
    else if (event.key === "ArrowLeft") next = (at - 1 + enabled.length) % enabled.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    if (next === -1) return;
    event.preventDefault();
    const target = enabled[next].id;
    refs.current[target]?.focus();
    if (activation === "automatic") select(target);
    else setRoving(target);
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setRoving(null);
  }

  const underline = variant === "underline";
  const grow = underline ? "" : fit === "fill" ? "flex-1" : "";
  const linkMode = tabs.some((t) => t.href);
  const lineBorder = hairline && !trailing ? "border-b border-neutral-150" : "";
  const track = underline ? `${lineTrack} ${lineBorder} ${size === "md" ? "gap-6" : "gap-1"}` : `${trackBase} ${fit === "fill" ? "w-full" : "w-fit max-w-full"}`;
  const tabClass = (isSelected: boolean, disabled?: boolean) =>
    underline
      ? `${lineBase} ${size === "md" && spacing === "roomy" ? roomyTab : `gap-tab-gap ${lineSizes[size]}`} ${size === "md" && spacing === "roomy" ? "min-h-12" : ""} ${disabled ? lineDisabled : isSelected ? lineSelected : lineRest}`
      : `${tabBase} ${grow} ${disabled ? tabDisabled : isSelected ? tabSelected : tabRest}`;
  const countClass = underline ? "font-tab-count text-neutral-500 count-nums" : "font-normal tabular-nums opacity-70";

  // Tools on the tab row. The hairline moves to this wrapper so that, when the row stacks, it runs under the tools.
  const onRow = (list: ReactNode) =>
    underline && trailing ? (
      <div className={`flex flex-col lg:flex-row lg:items-end lg:justify-between lg:gap-4 ${hairline ? "border-b border-neutral-150" : ""}`}>
        {list}
        <div className="py-3 lg:pt-0 lg:pb-2">{trailing}</div>
      </div>
    ) : (
      list
    );

  if (linkMode) {
    return onRow(
      <nav aria-label={label}>
        <ul className={track}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = tab.id === selected;
            const classes = tabClass(isSelected, tab.disabled);
            const inner = (
              <>
                {Icon && !underline ? <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
                {tab.label}
                {tab.count !== undefined ? <span className={countClass}>{tab.count}</span> : null}
              </>
            );
            return (
              <li key={tab.id} className={fit === "fill" && !underline ? "flex flex-1" : "flex"}>
                {tab.disabled || !tab.href ? (
                  <span aria-disabled="true" className={`${classes} ${underline ? "" : "w-full"}`}>
                    {inner}
                  </span>
                ) : (
                  <NavAnchor href={tab.href} current={isSelected ? "page" : undefined} className={`${classes} ${underline ? "" : "w-full"}`}>
                    {inner}
                  </NavAnchor>
                )}
              </li>
            );
          })}
        </ul>
      </nav>,
    );
  }

  const list = (
    <div role="tablist" aria-label={label} onBlur={onBlur} className={track}>
      {tabs.map((tab) => {
        const isSelected = tab.id === selected;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[tab.id] = node;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${tab.id}`}
            aria-selected={isSelected}
            aria-controls={panels ? `${baseId}-panel-${tab.id}` : undefined}
            tabIndex={tab.id === stop ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => select(tab.id)}
            onFocus={() => setRoving(tab.id)}
            className={tabClass(isSelected, tab.disabled)}
          >
            {tab.icon && !underline ? <tab.icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
            {tab.label}
            {tab.count !== undefined ? <span className={countClass}>{tab.count}</span> : null}
          </button>
        );
      })}
    </div>
  );

  if (!panels) return onRow(list);

  return (
    <div className="flex flex-col gap-6">
      {onRow(list)}
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${baseId}-panel-${tab.id}`}
          aria-labelledby={`${baseId}-tab-${tab.id}`}
          tabIndex={0}
          hidden={tab.id !== selected}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
