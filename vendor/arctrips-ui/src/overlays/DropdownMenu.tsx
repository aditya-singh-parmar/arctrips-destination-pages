"use client";

import { Check, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { closedClass, openClass, panelBase, placementClass, useFlip, type PopoverPlacement } from "./floating";
import { findTrigger } from "./trigger";

export type DropdownItem =
  | { type: "action"; label: string; icon?: LucideIcon; onSelect: () => void; destructive?: boolean; disabled?: boolean; shortcut?: string }
  | { type: "link"; label: string; icon?: LucideIcon; href: string }
  | { type: "radio"; label: string; value: string; checked: boolean; onSelect: () => void }
  | { type: "separator" }
  | { type: "header"; label: string; detail?: string };

export type DropdownTriggerProps = {
  ref: RefObject<HTMLButtonElement | null>;
  "aria-expanded": boolean;
  "aria-controls": string;
  "aria-haspopup": "menu";
  onClick: () => void;
};

export type DropdownMenuProps = {
  /** Renders the trigger. The menu also sets the ARIA attributes on the trigger element itself, so a Button needs only onClick. */
  renderTrigger: (props: DropdownTriggerProps) => ReactNode;
  items: DropdownItem[];
  /** The accessible name of the menu. */
  label: string;
  align?: "start" | "end";
  /** Controlled open state. Leave it out and the menu keeps its own. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Flip above the trigger near the viewport bottom. Set false for a menu held open in a docs specimen. Default true. */
  flip?: boolean;
};

const alignPlacement: Record<"start" | "end", PopoverPlacement> = { start: "below-start", end: "below-end" };

const itemBase =
  "flex min-h-tap w-full items-center gap-2 rounded-control px-2 text-left text-control font-normal transition-colors duration-150 ease-arc";
const itemEnabled = "text-neutral-900 hover:bg-azure-100 hover:text-azure-800 focus-visible:bg-azure-100 focus-visible:text-azure-800 active:bg-azure-200";
const itemDestructive = "text-error-700 hover:bg-error-100 focus-visible:bg-error-100 active:bg-error-100";
const itemDisabled = "cursor-not-allowed text-neutral-400";

const newTabNotice = "(opens in a new tab)";

export default function DropdownMenu({ renderTrigger, items, label, align = "start", open, onOpenChange, flip = true }: DropdownMenuProps) {
  const panelId = useId();
  const wrapper = useRef<HTMLDivElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const intent = useRef<"first" | "last">("first");
  const typed = useRef({ text: "", at: 0 });
  const [inner, setInner] = useState(false);
  const isOpen = open ?? inner;
  const wasOpen = useRef(isOpen);
  const placed = useFlip(isOpen, alignPlacement[align], wrapper, panel, flip);

  const getTrigger = useCallback(() => triggerRef.current ?? findTrigger(wrapper.current, panel.current), []);

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );

  /** The items a reader can reach: everything that is not a header, a separator or disabled. */
  const reachable = useCallback((): HTMLElement[] => {
    if (!panel.current) return [];
    return Array.from(panel.current.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])'));
  }, []);

  useEffect(() => {
    const el = getTrigger();
    if (!el) return;
    el.setAttribute("aria-expanded", String(isOpen));
    el.setAttribute("aria-controls", panelId);
    el.setAttribute("aria-haspopup", "menu");
  }, [isOpen, panelId, getTrigger]);

  useEffect(() => {
    if (isOpen && !wasOpen.current) {
      const list = reachable();
      (intent.current === "last" ? list[list.length - 1] : list[0])?.focus();
    }
    wasOpen.current = isOpen;
    intent.current = "first";
  }, [isOpen, reachable]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen, setOpen]);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) getTrigger()?.focus();
  };

  const onWrapperKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const onTrigger = !panel.current?.contains(target);

    if (onTrigger) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        intent.current = event.key === "ArrowUp" ? "last" : "first";
        if (isOpen) {
          const list = reachable();
          (event.key === "ArrowUp" ? list[list.length - 1] : list[0])?.focus();
        } else {
          setOpen(true);
        }
      } else if (event.key === "Escape" && isOpen) {
        setOpen(false);
      }
      return;
    }

    const list = reachable();
    const index = list.indexOf(target);
    const focusAt = (i: number) => list[(i + list.length) % list.length]?.focus();

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusAt(index + 1);
        return;
      case "ArrowUp":
        event.preventDefault();
        focusAt(index < 0 ? -1 : index - 1);
        return;
      case "Home":
        event.preventDefault();
        list[0]?.focus();
        return;
      case "End":
        event.preventDefault();
        list[list.length - 1]?.focus();
        return;
      case "Escape":
        event.preventDefault();
        close(true);
        return;
      case "Tab":
        // Focus goes back to the trigger first, so Tab continues in page order from there.
        close(true);
        return;
      case " ":
        if (target.tagName === "A") {
          event.preventDefault();
          target.click();
        }
        return;
      default:
        break;
    }

    // Typeahead: a letter moves to the next item that starts with what was typed.
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== " ") {
      const now = Date.now();
      const state = typed.current;
      state.text = now - state.at > 600 ? event.key.toLowerCase() : state.text + event.key.toLowerCase();
      state.at = now;
      const from = state.text.length === 1 ? index + 1 : index;
      for (let step = 0; step < list.length; step += 1) {
        const candidate = list[(from + step) % list.length];
        if (candidate.textContent?.trim().toLowerCase().startsWith(state.text)) {
          candidate.focus();
          break;
        }
      }
    }
  };

  const renderItem = (item: DropdownItem, i: number): ReactNode => {
    switch (item.type) {
      case "separator":
        return <div key={i} role="separator" className="my-1 h-px bg-neutral-150" />;
      case "header":
        return (
          <div key={i} role="presentation" className="px-2 py-2">
            <p className="text-control font-medium text-neutral-900">{item.label}</p>
            {item.detail ? <p className="text-control font-normal text-neutral-600">{item.detail}</p> : null}
          </div>
        );
      case "radio":
        return (
          <button
            key={i}
            type="button"
            role="menuitemradio"
            aria-checked={item.checked}
            tabIndex={-1}
            className={`${itemBase} ${itemEnabled}`}
            onClick={() => {
              item.onSelect();
              close(true);
            }}
          >
            <span className="flex-1">{item.label}</span>
            <span className="size-4 shrink-0 text-azure-800">
              {item.checked ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : null}
            </span>
          </button>
        );
      case "link": {
        const Icon = item.icon;
        const external = item.href.startsWith("http");
        const content = (
          <>
            {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-neutral-600" /> : null}
            <span className="flex-1">{item.label}</span>
            {external ? <span className="sr-only">{newTabNotice}</span> : null}
          </>
        );
        return external ? (
          <a key={i} role="menuitem" tabIndex={-1} href={item.href} target="_blank" rel="noopener noreferrer" className={`${itemBase} ${itemEnabled}`} onClick={() => setOpen(false)}>
            {content}
          </a>
        ) : (
          <Link key={i} role="menuitem" tabIndex={-1} href={item.href} className={`${itemBase} ${itemEnabled}`} onClick={() => setOpen(false)}>
            {content}
          </Link>
        );
      }
      case "action": {
        const Icon = item.icon;
        const tone = item.disabled ? itemDisabled : item.destructive ? itemDestructive : itemEnabled;
        return (
          <button
            key={i}
            type="button"
            role="menuitem"
            tabIndex={-1}
            aria-disabled={item.disabled ? true : undefined}
            className={`${itemBase} ${tone}`}
            onClick={() => {
              if (item.disabled) return;
              item.onSelect();
              close(true);
            }}
          >
            {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" className={item.disabled || item.destructive ? "shrink-0" : "shrink-0 text-neutral-600"} /> : null}
            <span className="flex-1">{item.label}</span>
            {item.shortcut ? <span className="shrink-0 pl-4 text-control-sm text-neutral-600">{item.shortcut}</span> : null}
          </button>
        );
      }
    }
  };

  return (
    <div ref={wrapper} className="relative inline-flex" onKeyDown={onWrapperKeyDown}>
      {renderTrigger({ ref: triggerRef, "aria-expanded": isOpen, "aria-controls": panelId, "aria-haspopup": "menu", onClick: () => setOpen(!isOpen) })}
      <div
        ref={panel}
        id={panelId}
        role="menu"
        aria-label={label}
        className={[panelBase, "p-1", placementClass[placed], "min-w-56", isOpen ? openClass : closedClass].join(" ")}
      >
        {items.map(renderItem)}
      </div>
    </div>
  );
}
