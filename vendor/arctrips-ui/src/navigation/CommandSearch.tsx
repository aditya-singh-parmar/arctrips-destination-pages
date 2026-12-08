"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { TextField } from "../forms";
import { useModal } from "../overlays/useModal";

export type CommandSearchItem = {
  title: string;
  href: string;
  /** The heading the result sits under, for example "Pages" or "Components". */
  group: string;
  /** Extra words that should find this result. */
  keywords?: string[];
  /** A short note at the right of the result, for example the page a component lives on. */
  hint?: string;
};

export type CommandSearchProps = {
  items: CommandSearchItem[];
  /** Controlled open state. Leave it out and the component keeps its own. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Open on Ctrl K or Command K, and on "/" outside a text field. Use it once per page. Default false. */
  globalShortcut?: boolean;
  /** Draw the search panel in the page instead of a trigger and a dialog, for a search page or a demo. */
  inline?: boolean;
  /** The text in the field when the panel opens. */
  defaultQuery?: string;
  /** The accessible name of the search field. Default "Search pages and components". */
  label?: string;
  /** The line after "Nothing matches". Default "Try a component name like ListingCard." */
  emptyHint?: string;
};

const EMPTY_LIMIT = 6;
const RESULT_LIMIT = 30;

type Entry = { item: CommandSearchItem; index: number };
type ResultGroup = { group: string; entries: Entry[] };

function scoreOf(item: CommandSearchItem, terms: string[]): number {
  const title = item.title.toLowerCase();
  const haystack = [item.title, item.group, item.hint ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase();
  if (!terms.every((term) => haystack.includes(term))) return -1;
  const phrase = terms.join(" ");
  if (title === phrase) return 100;
  if (title.startsWith(phrase)) return 60;
  if (title.split(/[\s-]+/).some((word) => word.startsWith(terms[0]))) return 30;
  return title.includes(terms[0]) ? 20 : 10;
}

/** Filter and group the items. Groups keep the order they first appear in items. */
function search(items: CommandSearchItem[], query: string): { groups: ResultGroup[]; flat: Entry[] } {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const order = [...new Set(items.map((item) => item.group))];
  let matches: { item: CommandSearchItem; score: number; position: number }[] = items.map((item, position) => ({ item, score: 0, position }));
  if (terms.length > 0) {
    matches = matches
      .map((m) => ({ ...m, score: scoreOf(m.item, terms) }))
      .filter((m) => m.score >= 0)
      .sort((a, b) => b.score - a.score || a.position - b.position)
      .slice(0, RESULT_LIMIT);
  }
  const groups: ResultGroup[] = [];
  const flat: Entry[] = [];
  for (const group of order) {
    let inGroup = matches.filter((m) => m.item.group === group).map((m) => m.item);
    if (terms.length === 0) inGroup = inGroup.slice(0, EMPTY_LIMIT);
    if (inGroup.length === 0) continue;
    // Indexes run across groups so the arrow keys walk one list.
    const fixed = inGroup.map((item, i) => ({ item, index: flat.length + i }));
    flat.push(...fixed);
    groups.push({ group, entries: fixed });
  }
  return { groups, flat };
}

type PanelProps = {
  items: CommandSearchItem[];
  defaultQuery: string;
  label: string;
  emptyHint: string;
  /** Called when a result is followed. */
  onFollow: () => void;
};

/** The field, the grouped results and the key hints. Owns the query and the highlighted result. */
function Panel({ items, defaultQuery, label, emptyHint, onFollow }: PanelProps) {
  const baseId = useId();
  const listId = `${baseId}-list`;
  const [query, setQuery] = useState(defaultQuery);
  const [active, setActive] = useState(0);
  const followKey = useRef(false);
  const { groups, flat } = useMemo(() => search(items, query), [items, query]);
  const current = flat.length === 0 ? -1 : Math.min(active, flat.length - 1);
  const optionId = (index: number) => `${baseId}-option-${index}`;

  useEffect(() => {
    if (!followKey.current || current < 0) return;
    followKey.current = false;
    document.getElementById(`${baseId}-option-${current}`)?.scrollIntoView({ block: "nearest" });
  }, [current, baseId]);

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (flat.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      followKey.current = true;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((current + step + flat.length) % flat.length);
    } else if (event.key === "Enter" && current >= 0) {
      event.preventDefault();
      document.getElementById(optionId(current))?.click();
    }
  }

  const status = flat.length === 0 ? "No results" : `${flat.length} ${flat.length === 1 ? "result" : "results"}`;

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-card bg-paper text-neutral-800 shadow-raise ring-1 ring-neutral-900/10">
      <div className="border-b border-neutral-150 p-4">
        <TextField
          role="combobox"
          aria-label={label}
          aria-expanded={flat.length > 0}
          aria-controls={flat.length > 0 ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={current >= 0 ? optionId(current) : undefined}
          autoComplete="off"
          spellCheck={false}
          leadingIcon={Search}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className="max-h-96 min-h-0 flex-1 overflow-y-auto p-2">
        {flat.length === 0 ? (
          <p className="px-4 py-8 text-center text-control text-neutral-700">{`Nothing matches "${query.trim()}". ${emptyHint}`}</p>
        ) : (
          <div role="listbox" id={listId} aria-label="Results" className="flex flex-col gap-2">
            {groups.map((group) => {
              const headingId = `${baseId}-group-${group.group}`;
              return (
                <div key={group.group} role="group" aria-labelledby={headingId} className="flex flex-col gap-1">
                  <p id={headingId} className="px-4 pt-2 text-control-sm font-semibold text-neutral-600">
                    {group.group}
                  </p>
                  {group.entries.map(({ item, index }) => {
                    const isActive = index === current;
                    return (
                      <Link
                        key={`${item.href}-${item.title}`}
                        id={optionId(index)}
                        href={item.href}
                        role="option"
                        aria-selected={isActive}
                        tabIndex={-1}
                        onClick={onFollow}
                        onMouseMove={() => setActive(index)}
                        className={`flex min-h-tap items-center justify-between gap-4 rounded-control px-4 text-control font-medium transition-colors duration-150 ease-arc ${
                          isActive ? "bg-azure-100 text-azure-700" : "text-neutral-800"
                        }`}
                      >
                        <span className="min-w-0 truncate">{item.title}</span>
                        {item.hint ? (
                          <span className={`shrink-0 text-control-sm font-normal ${isActive ? "text-azure-700" : "text-neutral-600"}`}>{item.hint}</span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>
      <p className="hidden border-t border-neutral-150 px-4 py-3 text-control-sm text-neutral-600 md:block">
        Up and Down to move, Enter to open, Escape to close.
      </p>
    </div>
  );
}

const subscribeNothing = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function CommandDialog({ items, open, onOpenChange, globalShortcut = false, defaultQuery = "", label = "Search pages and components", emptyHint = "Try a component name like ListingCard." }: Omit<CommandSearchProps, "inline">) {
  const [ownOpen, setOwnOpen] = useState(false);
  const isOpen = open ?? ownOpen;
  const setOpen = (next: boolean) => {
    if (open === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  };
  const latest = useRef({ isOpen, setOpen });
  latest.current = { isOpen, setOpen };
  const mac = useSyncExternalStore(subscribeNothing, isApple, () => true);

  const modal = useModal({
    open: isOpen,
    onClose: () => setOpen(false),
    initialFocus: (root) => root.querySelector("input"),
  });

  useEffect(() => {
    if (!globalShortcut) return;
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.altKey) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        latest.current.setOpen(!latest.current.isOpen);
      } else if (event.key === "/" && !event.metaKey && !event.ctrlKey && !isTyping(event.target) && !latest.current.isOpen) {
        event.preventDefault();
        latest.current.setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [globalShortcut]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-keyshortcuts={globalShortcut ? "Control+K Meta+K /" : undefined}
        className="inline-flex min-h-tap min-w-tap items-center justify-center gap-2 rounded-full border border-neutral-150 bg-paper px-3 text-control font-medium text-neutral-900 transition-colors duration-150 ease-arc hover:bg-neutral-50 active:bg-azure-100 sm:px-4"
      >
        <Search size={20} strokeWidth={2} aria-hidden="true" className="shrink-0" />
        <span className="sr-only sm:not-sr-only">Search</span>
        {globalShortcut ? (
          <span aria-hidden="true" className="hidden rounded-control border border-neutral-150 px-2 text-control-sm font-medium text-neutral-600 md:inline">
            {mac ? "⌘K" : "Ctrl K"}
          </span>
        ) : null}
      </button>
      <dialog
        ref={modal.ref}
        aria-label="Search"
        onCancel={modal.onCancel}
        onClose={modal.onNativeClose}
        onPointerDown={modal.onPointerDown}
        onClick={modal.onClick}
        className="mx-auto mt-8 mb-auto max-h-screen w-full max-w-measure overflow-visible bg-transparent p-4 transition duration-100 ease-arc backdrop:bg-neutral-900/10 backdrop:backdrop-blur-xs open:flex open:flex-col starting:open:scale-95 starting:open:opacity-0 md:mt-24"
      >
        {isOpen ? <Panel items={items} defaultQuery={defaultQuery} label={label} emptyHint={emptyHint} onFollow={() => setOpen(false)} /> : null}
      </dialog>
    </>
  );
}

/**
 * Search across the pages and components of a site from a trigger button, in a
 * dialog with grouped results and full keyboard control. Client component.
 */
export default function CommandSearch({ inline = false, ...props }: CommandSearchProps) {
  if (inline) {
    return (
      <div className="w-full max-w-measure">
        <Panel
          items={props.items}
          defaultQuery={props.defaultQuery ?? ""}
          label={props.label ?? "Search pages and components"}
          emptyHint={props.emptyHint ?? "Try a component name like ListingCard."}
          onFollow={() => {}}
        />
      </div>
    );
  }
  return <CommandDialog {...props} />;
}
