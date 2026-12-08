"use client";

import { LocateFixed, Minus, Plus } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Skeleton, EmptyState } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { Stack } from "../layout-and-surfaces";
import { Caption } from "../typography";
import { formatCount, formatMoney, formatPrice } from "../lib/format";
import type { Listing } from "../lib/types";

export type PinPosition = { x: number; y: number };

export type MapPanelProps = {
  listings: Listing[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  state?: DataState;
  onRetry?: () => void;
  /** pins draws a price pin for each listing. point draws one azure teardrop for the first listing, with zoom and locate buttons. */
  variant?: "pins" | "point";
  /** Replaces the drawn coast, for an app that plugs in map tiles. Pins and controls draw over it. */
  renderMap?: ReactNode;
  /** Rows below the map, for example one per pin. */
  list?: ReactNode;
  /** The frame height. `aspect` (default) is 4 by 3. `strip` is 240px, then 264px from 768px, the wizard map. A number is a fixed height in 4px steps: 48 is 192px, 60 is 240px, 66 is 264px, 80 is 320px. A fixed frame rests on a hairline instead of the media shadow. */
  height?: "aspect" | "strip" | 48 | 60 | 66 | 80;
  /** Point variant only. The pin position as percentages of the frame. Setting it, with onPinMove, makes the pin draggable and drops the zoom controls. Default centre. */
  pin?: PinPosition;
  /** Called while the pin is dragged, or moved 2 percent by an arrow key. */
  onPinMove?: (position: PinPosition) => void;
  /** The accessible name of the draggable pin. */
  pinLabel?: string;
  /** A short instruction on a paper chip at the bottom left of the frame. */
  hint?: string;
  /** The empty and error words, written for a guest. */
  emptyTitle?: string;
  emptyBody?: string;
  errorTitle?: string;
  errorBody?: string;
};

/**
 * The drawn coast covers this box. A listing's lat and lng fall in a 20 by 20
 * grid over it, so any number of listings plot and none needs a slot. A
 * listing outside the box is counted under the map instead.
 */
const BOX = { north: 49.2, south: 48.9, west: -125.97, east: -125.5 };
const CELLS = 20;

/** Whole class names, so Tailwind sees them. Index is the cell, 0 based. */
const colStart = [
  "col-start-1", "col-start-2", "col-start-3", "col-start-4", "col-start-5", "col-start-6", "col-start-7", "col-start-8", "col-start-9", "col-start-10",
  "col-start-11", "col-start-12", "col-start-13", "col-start-14", "col-start-15", "col-start-16", "col-start-17", "col-start-18", "col-start-19", "col-start-20",
];
const rowStart = [
  "row-start-1", "row-start-2", "row-start-3", "row-start-4", "row-start-5", "row-start-6", "row-start-7", "row-start-8", "row-start-9", "row-start-10",
  "row-start-11", "row-start-12", "row-start-13", "row-start-14", "row-start-15", "row-start-16", "row-start-17", "row-start-18", "row-start-19", "row-start-20",
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
type Cell = { col: number; row: number };

/** A pin is about 5 cells wide and 4 tall in a 288px frame, so two pins closer than 6 by 5 collide. */
const collides = (a: Cell, b: Cell) => Math.abs(a.col - b.col) < 6 && Math.abs(a.row - b.row) < 5;
const rowOffsets = [0, 5, -5, 10, -10, 15, -15];

/**
 * Each listing's cell, from its lat and lng. A pin is held 4 cells from the
 * left and right edges and 3 from the top and bottom, so it never crosses the
 * frame. A pin that would land on an earlier one steps down or up, then
 * sideways, until it is clear. Null when a listing has no coordinates or lies off the drawn coast.
 */
function place(listings: Listing[]): { listing: Listing; cell: Cell }[] {
  const out: { listing: Listing; cell: Cell }[] = [];
  for (const listing of listings) {
    if (listing.lat === undefined || listing.lng === undefined) continue;
    const rawCol = Math.floor(((listing.lng - BOX.west) / (BOX.east - BOX.west)) * CELLS);
    const rawRow = Math.floor(((BOX.north - listing.lat) / (BOX.north - BOX.south)) * CELLS);
    if (rawCol < 0 || rawCol >= CELLS || rawRow < 0 || rawRow >= CELLS) continue;
    const col = clamp(rawCol + 1, 4, CELLS - 3);
    let cell: Cell = { col, row: clamp(rawRow + 1, 3, CELLS - 2) };
    search: for (const dc of [0, 6, -6]) {
      for (const offset of rowOffsets) {
        const tryCell = { col: clamp(col + dc, 4, CELLS - 3), row: clamp(rawRow + 1 + offset, 3, CELLS - 2) };
        if (!out.some((o) => collides(o.cell, tryCell))) {
          cell = tryCell;
          break search;
        }
      }
    }
    out.push({ listing, cell });
  }
  return out;
}

const cellClass = (c: Cell) => `${colStart[c.col - 1]} ${rowStart[c.row - 1]}`;

/** Place names, drawn over the coast. Each steps down or up until it clears every pin. */
const placeNames: { name: string; col: number; row: number; half: number; className: string }[] = [
  { name: "Tofino", col: 3, row: 3, half: 2, className: "fill-neutral-700" },
  { name: "Clayoquot Sound", col: 11, row: 2, half: 4, className: "fill-neutral-700" },
  { name: "Long Beach", col: 4, row: 10, half: 3, className: "fill-neutral-700" },
  { name: "Pacific Ocean", col: 4, row: 17, half: 3, className: "fill-azure-700" },
  { name: "Ucluelet", col: 14, row: 19, half: 3, className: "fill-neutral-700" },
];

function placeLabels(pins: Cell[]) {
  const taken: Cell[] = [];
  return placeNames.map((n) => {
    let row = n.row;
    for (const offset of rowOffsets) {
      const r = clamp(n.row + offset, 1, CELLS);
      const clear = !pins.some((p) => Math.abs(p.col - n.col) < 3 + n.half && Math.abs(p.row - r) < 3);
      if (clear) {
        row = r;
        break;
      }
    }
    taken.push({ col: n.col, row });
    return { ...n, row };
  });
}

const heightClass = { strip: "h-60 md:h-66", 48: "h-48", 60: "h-60", 66: "h-66", 80: "h-80" } as const;

const zoomLayer = ["scale-100", "scale-150", "scale-200"] as const;
/** The inverse of each zoom, so a pin keeps its size while the coast grows under it. */
const zoomPin = ["scale-100", "scale-67", "scale-50"] as const;

/** A bold price pill with a small tail, so it reads as a pin. The tail takes the pill's own fill. */
const pinBase =
  "relative place-self-center inline-flex min-h-tap items-center rounded-full px-3 text-control font-bold tabular-nums transition-colors duration-150 ease-arc after:absolute after:top-full after:left-1/2 after:-mt-1 after:size-2 after:-translate-x-1/2 after:rotate-45 after:bg-inherit";
const pinRest = "bg-paper text-neutral-900 shadow-lift hover:z-10 hover:bg-azure-100 active:bg-azure-200";
const pinSelected = "z-10 bg-azure-600 text-paper shadow-raise";
const controlClass =
  "inline-flex size-tap items-center justify-center rounded-full bg-paper text-neutral-900 shadow-lift transition-colors duration-150 ease-arc select-none hover:bg-azure-100 active:bg-azure-200 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-paper";

/** The azure teardrop pin, 28 by 36, with a paper dot. Its tip sits on the point. */
function TeardropPin() {
  return (
    <svg width="28" height="36" viewBox="0 0 28 36" aria-hidden="true" focusable="false">
      <path d="M14 0C6.3 0 0 6.2 0 13.8 0 24 14 36 14 36s14-12 14-22.2C28 6.2 21.7 0 14 0Z" className="fill-azure-600" />
      <circle cx="14" cy="14" r="5" className="fill-paper" />
    </svg>
  );
}

/** The coast of the Esowista Peninsula, drawn from tokens. Decorative. */
function Illustration() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className="absolute inset-0 size-full">
      <rect width="400" height="300" className="fill-azure-100" />
      <ellipse cx="34" cy="16" rx="18" ry="7" className="fill-ocean-100 stroke-azure-250" />
      <ellipse cx="118" cy="20" rx="9" ry="4" className="fill-ocean-100 stroke-azure-250" />
      <path
        d="M 46 40 C 60 30 84 32 100 46 C 120 54 150 52 190 50 C 240 48 290 34 340 20 L 400 12 L 400 300 L 330 300 C 320 284 300 278 280 268 C 262 262 250 246 232 234 C 200 212 168 190 140 166 C 112 142 92 118 76 92 C 62 70 44 58 46 40 Z"
        className="fill-ocean-100 stroke-azure-250 stroke-2"
      />
      <path d="M 96 72 C 110 66 132 72 128 90 C 122 108 100 104 92 92 C 88 84 90 76 96 72 Z" className="fill-ocean-100" />
      <path d="M 210 92 C 240 82 276 90 280 112 C 282 134 236 140 214 128 C 200 118 198 98 210 92 Z" className="fill-ocean-100" />
      <path d="M 300 176 C 326 168 356 180 352 208 C 348 232 314 238 300 222 C 290 208 288 184 300 176 Z" className="fill-ocean-100" />
      <path d="M 160 196 C 176 200 196 222 188 240 C 176 254 150 240 148 222 C 146 210 150 196 160 196 Z" className="fill-ocean-100" />
    </svg>
  );
}

/** A drawn map of the Tofino and Ucluelet coast, with a price pin for each listing placed from its coordinates. Makes no network request. */
export default function MapPanel({
  listings,
  selectedId = null,
  onSelect,
  state = "ready",
  onRetry,
  variant = "pins",
  renderMap,
  list,
  height = "aspect",
  pin = { x: 50, y: 50 },
  onPinMove,
  pinLabel = "Map pin. Drag it, or use the arrow keys, to adjust the location.",
  hint,
  emptyTitle = "Nothing to show on the map",
  emptyBody = "Try a wider search to see places in Tofino and Ucluelet.",
  errorTitle = "The map did not load",
  errorBody = "Nothing was lost. Your results are still listed.",
}: MapPanelProps) {
  const [zoom, setZoom] = useState(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLButtonElement | null>(null);
  const dragging = useRef(false);
  const movable = variant === "point" && onPinMove !== undefined;

  // The pin moves by percentage, which no utility class can express, so its offset is set on the element each render.
  const placePin = (el: HTMLButtonElement | null) => {
    pinRef.current = el;
    if (!el) return;
    el.style.left = `${pin.x}%`;
    el.style.top = `${pin.y}%`;
  };

  const moveTo = (clientX: number, clientY: number) => {
    const box = frameRef.current?.getBoundingClientRect();
    if (!box || !onPinMove) return;
    const round = (n: number) => Math.round(clamp(n, 0, 100) * 10) / 10;
    onPinMove({ x: round(((clientX - box.left) / box.width) * 100), y: round(((clientY - box.top) / box.height) * 100) });
  };
  const onPinDown = (event: PointerEvent<HTMLButtonElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPinDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (dragging.current) moveTo(event.clientX, event.clientY);
  };
  const onPinKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[event.key];
    if (!step || !onPinMove) return;
    event.preventDefault();
    onPinMove({ x: clamp(pin.x + step[0], 0, 100), y: clamp(pin.y + step[1], 0, 100) });
  };

  if (state === "loading") {
    return (
      <div aria-busy="true">
        <span className="sr-only">Loading map</span>
        <Skeleton shape="block" aspect="4/3" />
      </div>
    );
  }
  if (state === "error") {
    return <EmptyState tone="error" title={errorTitle} body={errorBody} onRetry={onRetry} />;
  }

  const placed = place(variant === "point" ? listings.slice(0, 1) : listings);
  const frameClass = height === "aspect" ? "aspect-4/3 shadow-media" : `${heightClass[height]} ring-1 ring-neutral-900/10`;
  const labels = placeLabels(placed.map((p) => p.cell));
  const hidden = (variant === "point" ? Math.min(listings.length, 1) : listings.length) - placed.length;

  if (state === "empty" || (placed.length === 0 && !movable)) {
    return <EmptyState title={emptyTitle} body={emptyBody} />;
  }

  const point = variant === "point";

  return (
    <Stack gap={2}>
      <div
        ref={frameRef}
        role="region"
        aria-label={movable ? "Map" : point ? `Map of ${placed[0].listing.title}` : "Map of Tofino and Ucluelet"}
        className={`relative w-full overflow-hidden rounded-card ${frameClass} ${movable ? "touch-none" : ""}`}
      >
        <div className={`absolute inset-0 origin-center transition-transform duration-300 ease-arc ${zoomLayer[point ? zoom : 0]}`}>
          {renderMap ?? <Illustration />}
          <div className="absolute inset-0 grid grid-cols-20 grid-rows-20">
            {labels.map((l) => (
              <span key={l.name} aria-hidden="true" className={`${colStart[l.col - 1]} ${rowStart[l.row - 1]} place-self-center text-control-sm font-semibold whitespace-nowrap ${l.className.replace("fill-", "text-")}`}>
                {l.name}
              </span>
            ))}
            {placed.map(({ listing, cell }) => {
              if (movable) return null;
              if (point) {
                return (
                  <span key={listing.id} className={`${cellClass(cell)} place-self-center ${zoomPin[zoom]}`}>
                    <span className="block -translate-y-1/2">
                      <TeardropPin />
                    </span>
                  </span>
                );
              }
              const selected = listing.id === selectedId;
              return (
                <button
                  key={listing.id}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${formatPrice(listing.price)}, ${listing.title}`}
                  onClick={() => onSelect?.(listing.id)}
                  className={[pinBase, cellClass(cell), selected ? pinSelected : pinRest].join(" ")}
                >
                  {formatMoney(listing.price.amount)}
                </button>
              );
            })}
          </div>
        </div>
        {movable ? (
          <button
            ref={placePin}
            type="button"
            aria-label={pinLabel}
            onPointerDown={onPinDown}
            onPointerMove={onPinDrag}
            onPointerUp={() => {
              dragging.current = false;
            }}
            onKeyDown={onPinKey}
            className="absolute inline-flex size-tap -translate-x-1/2 -translate-y-full cursor-grab items-center justify-center rounded-full text-azure-600 outline-none focus-visible:ring-3 focus-visible:ring-azure-600/50 active:cursor-grabbing"
          >
            <TeardropPin />
          </button>
        ) : null}
        {hint ? <span className="absolute bottom-3 left-3 inline-flex min-h-8 items-center rounded-full bg-paper px-3 py-1 text-control font-medium text-navy shadow-lift">{hint}</span> : null}
        {point && !movable ? (
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            <button type="button" aria-label="Zoom in" disabled={zoom >= 2} onClick={() => setZoom(zoom + 1)} className={controlClass}>
              <Plus size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Zoom out" disabled={zoom <= 0} onClick={() => setZoom(zoom - 1)} className={controlClass}>
              <Minus size={20} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Back to the listing" onClick={() => setZoom(0)} className={controlClass}>
              <LocateFixed size={20} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
      {hidden > 0 ? <Caption>{`${formatCount(hidden, "listing", "listings")} ${hidden === 1 ? "is" : "are"} not shown on the map.`}</Caption> : null}
      {renderMap ? null : <Caption>Map illustration, not to scale.</Caption>}
      {list}
    </Stack>
  );
}
