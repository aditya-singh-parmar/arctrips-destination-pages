"use client";

import { Check, Search, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../buttons-and-links";
import { FormField, TextField } from "../forms";
import { Heading } from "../typography";
import { iconGroups } from "../lib/icons";
import ArcTripsIcon, { arcTripsIconLabels, arcTripsIconNames, type ArcTripsIconName } from "./ArcTripsIcon";

type Tile =
  | { kind: "lucide"; name: string; label: string; icon: LucideIcon; snippet: string }
  | { kind: "original"; name: ArcTripsIconName; label: string; snippet: string };

type Group = { id: string; label: string; tiles: readonly Tile[] };

const originalsId = "arctrips-originals";

const groups: readonly Group[] = [
  ...iconGroups.map((g) => ({
    id: g.id,
    label: g.label,
    tiles: g.icons.map((e): Tile => ({ kind: "lucide", name: e.name, label: e.label, icon: e.icon, snippet: `import { ${e.name} } from "lucide-react"` })),
  })),
  {
    id: originalsId,
    label: "ArcTrips originals",
    tiles: arcTripsIconNames.map((name): Tile => ({ kind: "original", name, label: arcTripsIconLabels[name], snippet: `<ArcTripsIcon name="${name}" />` })),
  },
];

/** The all view lists each lucide icon once, under the first group that holds it. */
function dedupe(list: readonly Group[]): Group[] {
  const seen = new Set<string>();
  return list.map((g) => ({
    ...g,
    tiles: g.tiles.filter((t) => {
      const key = `${t.kind}:${t.name}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }),
  }));
}

const uniqueGroups = dedupe(groups);
const totalCount = uniqueGroups.reduce((n, g) => n + g.tiles.length, 0);

/** Every word of the query must appear in the name, the label or the group. "hot tub" finds the pool icon. */
function matches(tile: Tile, groupLabel: string, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = `${tile.name} ${tile.label} ${groupLabel}`.toLowerCase();
  const squashed = text.replace(/[\s-]+/g, "");
  return words.every((w) => text.includes(w) || squashed.includes(w.replace(/-/g, "")));
}

export type IconLibraryProps = {
  /** Start on one group, by id such as "weather-and-tide". Leave it out for every icon. */
  initialGroup?: string;
  /** Start with a search already typed, for docs states. */
  initialQuery?: string;
  /** narrow keeps two tile columns for a small frame. wide adds columns at md and lg. */
  layout?: "wide" | "narrow";
};

const gridClass = { wide: "grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6", narrow: "grid grid-cols-2 gap-3" } as const;
/** An odd last tile spans the row while the grid has two columns, so no tile sits alone. */
const tileItemClass = { wide: "min-w-0 odd:last:col-span-2 md:odd:last:col-span-1", narrow: "min-w-0 odd:last:col-span-2" } as const;
const chipRowClass = {
  wide: "-mx-1 flex gap-2 overflow-x-auto px-1 py-1 md:flex-wrap md:overflow-visible",
  narrow: "-mx-1 flex gap-2 overflow-x-auto px-1 py-1",
} as const;

const tileBase =
  "flex h-full w-full min-w-0 flex-col items-center gap-2 rounded-control border px-3 py-4 text-center transition-colors duration-150 ease-arc";
const tileRest = "border-neutral-150 bg-paper hover:border-neutral-300 hover:bg-neutral-50 active:bg-neutral-100";
const tileCopied = "border-azure-600 bg-azure-100";

const copiedMs = 2000;

/**
 * A searchable browser for every icon the system names, plus the ArcTrips
 * originals. Search by name or by plain words, filter by group, and select a
 * tile to copy its import line. Client component: import the file directly.
 */
export default function IconLibrary({ initialGroup, initialQuery = "", layout = "wide" }: IconLibraryProps) {
  const [query, setQuery] = useState(initialQuery);
  const [groupId, setGroupId] = useState(initialGroup ?? "all");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uid = useId();

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const source = groupId === "all" ? groups : groups.filter((g) => g.id === groupId);
  const matched = source.map((g) => ({ ...g, tiles: g.tiles.filter((t) => matches(t, g.label, query)) }));
  // Match against every group first, then show each icon once, under the first group where it matched.
  const visible = (groupId === "all" ? dedupe(matched) : matched).filter((g) => g.tiles.length > 0);
  const shown = visible.reduce((n, g) => n + g.tiles.length, 0);
  const trimmed = query.trim();

  async function copy(tile: Tile) {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(tile.snippet);
      setCopyFailed(false);
      setCopiedKey(`${tile.kind}:${tile.name}`);
      timer.current = setTimeout(() => setCopiedKey(null), copiedMs);
    } catch {
      setCopiedKey(null);
      setCopyFailed(true);
    }
  }

  function reset() {
    setQuery("");
    setGroupId("all");
  }

  const emptyText = `No icons match '${trimmed}'. Try a shorter word.`;
  const countText = trimmed || groupId !== "all" ? `${shown} of ${totalCount} icons` : `${totalCount} icons`;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="max-w-lede">
        <FormField label="Search icons" hint="Search by name or by plain words, such as fish, tide or hot tub. Select a tile to copy its code.">
          {(f) => (
            <TextField
              id={f.id}
              aria-describedby={f.describedBy}
              type="search"
              leadingIcon={Search}
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          )}
        </FormField>
      </div>

      <div role="group" aria-label="Filter by group" className={chipRowClass[layout]}>
        <ChipButton pressed={groupId === "all"} onClick={() => setGroupId("all")} count={totalCount}>
          All
        </ChipButton>
        {groups.map((g) => (
          <ChipButton key={g.id} pressed={groupId === g.id} onClick={() => setGroupId(g.id)} count={g.tiles.length}>
            {g.label}
          </ChipButton>
        ))}
      </div>

      <p role="status" aria-live="polite" className={["text-control-sm text-neutral-600 tabular-nums", shown === 0 ? "sr-only" : ""].filter(Boolean).join(" ")}>
        {shown === 0 ? emptyText : countText}
      </p>

      {shown === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-card border border-neutral-150 bg-neutral-50 p-8">
          <p aria-hidden="true" className="text-body text-neutral-800">
            {emptyText}
          </p>
          <Button variant="outline" size="sm" onClick={reset}>
            Clear search
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          {visible.map((g) => (
            <section key={g.id} aria-labelledby={`${uid}-${g.id}`} className="flex flex-col gap-4">
              <Heading level={4} id={`${uid}-${g.id}`}>
                {g.label}
              </Heading>
              <ul className={gridClass[layout]}>
                {g.tiles.map((t) => {
                  const key = `${t.kind}:${t.name}`;
                  const copied = copiedKey === key;
                  return (
                    <li key={key} className={tileItemClass[layout]}>
                      <button
                        type="button"
                        aria-label={`Copy ${t.name} (${t.label})`}
                        onClick={() => {
                          void copy(t);
                        }}
                        className={[tileBase, copied ? tileCopied : tileRest].join(" ")}
                      >
                        {copied ? (
                          <Check size={24} strokeWidth={2} aria-hidden="true" className="text-azure-700" />
                        ) : t.kind === "lucide" ? (
                          <t.icon size={24} strokeWidth={2} aria-hidden="true" className="text-neutral-900" />
                        ) : (
                          <ArcTripsIcon name={t.name} size={24} className="text-neutral-900" />
                        )}
                        {/* Both states share one grid cell, so the tile never changes size. */}
                        <span className="inline-grid min-w-0">
                          <span className={["col-start-1 row-start-1 flex min-w-0 flex-col items-center", copied ? "invisible" : ""].filter(Boolean).join(" ")}>
                            <span className="text-control-sm font-semibold break-words text-neutral-600">{t.name}</span>
                            <span className="text-control-sm font-normal break-words text-neutral-600">{t.label}</span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={["col-start-1 row-start-1 text-center text-control-sm font-semibold text-azure-700", copied ? "" : "invisible"].join(" ")}
                          >
                            Copied
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <span role="status" aria-live="polite" className="sr-only">
        {copiedKey ? "Copied" : ""}
      </span>
      {copyFailed ? (
        <p role="alert" className="text-control-sm font-semibold text-error-700">
          Could not copy. Select the name and copy it by hand.
        </p>
      ) : null}
    </div>
  );
}

type ChipButtonProps = { pressed: boolean; onClick: () => void; count: number; children: string };

const chipBase =
  "inline-flex min-h-tap shrink-0 items-center gap-2 rounded-full border px-4 text-control-sm font-semibold whitespace-nowrap transition-colors duration-150 ease-arc";
const chipRest = "border-neutral-200 bg-paper text-neutral-800 hover:border-neutral-300 hover:bg-neutral-50 active:bg-neutral-100";
const chipOn = "border-azure-600 bg-azure-100 text-azure-700 hover:bg-azure-200 active:bg-azure-250";

/** A group filter. Pressed is shown by the check, the border and the fill together. */
function ChipButton({ pressed, onClick, count, children }: ChipButtonProps) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick} className={[chipBase, pressed ? chipOn : chipRest].join(" ")}>
      {pressed ? <Check size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
      {children}
      <span className="font-normal tabular-nums">{count}</span>
    </button>
  );
}
