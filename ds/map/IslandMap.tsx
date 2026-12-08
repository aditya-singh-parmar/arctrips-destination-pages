import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ISLAND_PATH, ISLAND_TRANSFORM, ISLAND_VIEWBOX, TOWN_MARKERS, projectLatLon } from "./island";
import { cx, type Level } from "../cx";
import { Heading } from "../Heading";

/* The Discover Vancouver Island coastline (ds/map/island.ts) with Hermelie's five regions as zones. Each zone is
   a rough polygon clipped to the real coastline, so its edge on the water is exact and only the inland borders
   are drawn by hand: a reading map, not one to navigate by. */
export type Zone = "north" | "north-central" | "central" | "west-coast" | "south";

const ZONES: Record<Zone, { points: string; fill: string; ink: string; label: { x: number; y: number; r?: number } }> = {
  north: { points: "-10,-10 930,-10 640,420 380,820 -10,820", fill: "var(--color-azure-200)", ink: "var(--color-navy)", label: { x: 470, y: 290, r: 32 } },
  "north-central": { points: "930,-10 1700,-10 1500,300 1100,680 1040,650 800,560 600,500 640,420", fill: "var(--color-azure-300)", ink: "var(--color-navy)", label: { x: 960, y: 500, r: 32 } },
  "west-coast": { points: "588,500 600,500 800,560 1040,650 1100,680 1230,740 1400,850 1500,1000 1520,1200 150,1200 150,820 380,820", fill: "var(--color-azure-600)", ink: "var(--color-paper)", label: { x: 1080, y: 780, r: 32 } },
  central: { points: "1100,680 1500,300 1960,300 1960,700 1660,900 1620,975 1530,1040 1500,1000 1400,850 1230,740", fill: "var(--color-azure-400)", ink: "var(--color-navy)", label: { x: 1400, y: 770, r: 32 } },
  south: { points: "1500,1000 1530,1040 1620,975 1660,900 1960,700 1960,1200 1520,1200", fill: "var(--color-navy)", ink: "var(--color-paper)", label: { x: 1660, y: 1035, r: 0 } },
};
/* The island's own bounds, so the drawing fills its panel. */
const VIEW = "110 70 1760 1050";

export type MapRegion = { zone: Zone; name: string; short: string; text: string; href?: string };

/**
 * The island by region (Hermelie's "Explore Vancouver Island by Region"): the map at the left, the regions as a
 * list at the right. Pointing at a zone or a list item lights its partner, with CSS only. The list carries the
 * links for keyboard and screen reader; the zones are a second, pointer-only way in.
 */
export function IslandMap({ regions, level = 3, id = "island-map" }: { regions: MapRegion[]; level?: Level; id?: string }) {
  const css = regions
    .map((r) => {
      const z = `[data-zone="${r.zone}"]`;
      const i = `[data-item="${r.zone}"]`;
      return `#${id}:has(${i}:is(:hover,:focus-within)) ${z} polygon,#${id}:has(${z}:hover) ${z} polygon{opacity:1;filter:brightness(1.06)}#${id}:has(${z}:hover) ${i},#${id}:has(${i}:is(:hover,:focus-within)) ${i}{background:var(--color-paper);box-shadow:var(--shadow-lift)}`;
    })
    .join("");
  return (
    <div id={id} className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
      <style>{`#${id}:has([data-item]:is(:hover,:focus-within)) polygon,#${id}:has([data-zone]:hover) polygon{opacity:.5}${css}`}</style>
      <figure className="relative overflow-hidden rounded-card bg-azure-100 p-3 sm:p-6">
        <svg viewBox={VIEW} role="img" aria-labelledby={`${id}-t`} className="block h-auto w-full">
          <title id={`${id}-t`}>{`Map of Vancouver Island and its regions: ${regions.map((r) => r.name).join(", ")}`}</title>
          <defs>
            <clipPath id={`${id}-clip`}>
              <path transform={ISLAND_TRANSFORM} d={ISLAND_PATH} />
            </clipPath>
          </defs>
          <text x="330" y="1010" className="fill-azure-600" fontSize="34" fontWeight="500" letterSpacing="1">
            Pacific Ocean
          </text>
          <text x="1480" y="430" className="fill-azure-600" fontSize="34" fontWeight="500" letterSpacing="1">
            Strait of Georgia
          </text>
          <g clipPath={`url(#${id}-clip)`}>
            {regions.map((r) => {
              const z = ZONES[r.zone];
              const poly = <polygon points={z.points} style={{ fill: z.fill }} className="transition-[opacity,filter] duration-300 ease-out-expo" />;
              return (
                <g key={r.zone} data-zone={r.zone}>
                  {r.href ? (
                    <a href={r.href} tabIndex={-1} aria-hidden className="cursor-pointer">
                      {poly}
                    </a>
                  ) : (
                    poly
                  )}
                </g>
              );
            })}
          </g>
          <path transform={ISLAND_TRANSFORM} d={ISLAND_PATH} fill="none" style={{ stroke: "var(--color-paper)" }} strokeWidth="40" strokeLinejoin="round" opacity=".9" />
          {regions.map((r) => {
            const z = ZONES[r.zone];
            return (
              <text key={r.zone} x={z.label.x} y={z.label.y} textAnchor="middle" style={{ fill: z.ink }} fontSize="44" fontWeight="650" letterSpacing="0.5" transform={z.label.r ? `rotate(${z.label.r} ${z.label.x} ${z.label.y})` : undefined} className="pointer-events-none select-none">
                {r.short}
              </text>
            );
          })}
        </svg>
      </figure>
      <ul className="flex flex-col gap-1">
        {regions.map((r) => {
          const z = ZONES[r.zone];
          return (
            <li key={r.zone} data-item={r.zone} className="group relative rounded-card px-4 py-3.5 transition-[background-color,box-shadow] duration-300 ease-out-expo">
              <div className="flex items-start gap-3.5">
                <span aria-hidden className="mt-1.5 size-3.5 shrink-0 rounded-full ring-1 ring-navy/10" style={{ background: z.fill }} />
                <div className="flex flex-col gap-0.5">
                  <Heading level={level} className="text-body font-semibold text-neutral-900">
                    {r.href ? (
                      <Link href={r.href} className="after:absolute after:inset-0 focus-visible:outline-none">
                        {r.name}
                      </Link>
                    ) : (
                      r.name
                    )}
                  </Heading>
                  <p className="text-body text-neutral-600">{r.text}</p>
                </div>
                {r.href ? <ArrowRight aria-hidden size={18} strokeWidth={1.75} className="mt-1 ml-auto shrink-0 text-azure-600 opacity-0 transition-[opacity,transform] duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-within:opacity-100" /> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Where one place sits on the island: the coastline and a single marker. For town and guide pages. */
export function Locator({ place, at, caption }: { place: string; at: keyof typeof TOWN_MARKERS | { lat: number; lon: number }; caption?: string }) {
  const p = typeof at === "string" ? TOWN_MARKERS[at] : projectLatLon(at.lat, at.lon);
  return (
    <figure className="flex flex-col gap-3">
      <div className="rounded-card bg-azure-100 p-4">
        <svg viewBox={ISLAND_VIEWBOX} role="img" aria-label={`Vancouver Island, with ${place} marked`} className="block h-auto w-full">
          <path transform={ISLAND_TRANSFORM} d={ISLAND_PATH} style={{ fill: "var(--color-azure-300)" }} />
          <circle cx={p.x} cy={p.y} r="70" style={{ fill: "var(--color-azure-600)" }} opacity=".18" />
          <circle cx={p.x} cy={p.y} r="24" style={{ fill: "var(--color-azure-700)", stroke: "var(--color-paper)" }} strokeWidth="9" />
        </svg>
      </div>
      <figcaption className={cx("text-body text-neutral-700")}>{caption ?? place}</figcaption>
    </figure>
  );
}
