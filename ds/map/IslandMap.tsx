"use client";
import { useEffect, useRef } from "react";
import { ISLAND_ATTRIBUTION, ISLAND_FULL_TRANSFORM, ISLAND_PATH_FULL, ISLAND_VIEWBOX, TREES } from "./island";
import { mountIslandMap, type ImapPlace } from "./imap";
import { ISLAND_REGIONS, type MapPlace } from "./regions";
import type { Level } from "../cx";
import { Heading } from "../Heading";
import "./island-map.css";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * The Discover Vancouver Island map: the OpenStreetMap coastline, firs inland, every place at its real
 * coordinates, region chips, a search box, zoom controls and a place card, with the place list beside it.
 * Without JavaScript it is still a map and the list still links; the list is the accessible route, so the SVG
 * pins are hidden from assistive tech.
 */
export function IslandMap({ places, id = "imap", level = 3, start = "all" }: { places: MapPlace[]; id?: string; level?: Level; start?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const regionName = Object.fromEntries(ISLAND_REGIONS.map((r) => [r.id, r.name]));
  const data: ImapPlace[] = places.map((p) => ({ k: slug(p.name), n: p.name, r: p.region, rn: regionName[p.region], x: p.x, y: p.y, h: p.href ?? "" }));

  useEffect(() => {
    if (!root.current) return;
    const stop = mountIslandMap(root.current, data);
    if (start !== "all") root.current.querySelector<HTMLButtonElement>(`.imap__chip[data-region="${start}"]`)?.click();
    return stop;
    // The places are static for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Paint order is click order: the small islands go first so a town beside one stays on top. */
  const order = [...places].sort((a, b) => Number(b.name.endsWith("Island")) - Number(a.name.endsWith("Island")));

  return (
    <div ref={root} id={id} className="imap">
      <div className="imap__bar">
        <div className="imap__chips" role="group" aria-label="Filter by region">
          <button type="button" className="imap__chip is-on" data-region="all" aria-pressed="true">
            All
          </button>
          {ISLAND_REGIONS.map((r) => (
            <button key={r.id} type="button" className="imap__chip" data-region={r.id} aria-pressed="false">
              {r.name}
            </button>
          ))}
        </div>
        <label className="imap__find">
          <span className="sr-only">Find a place</span>
          <input type="search" placeholder="Find a place" autoComplete="off" spellCheck={false} />
        </label>
      </div>
      <div className="imap__main">
        <div className="imap__stage" tabIndex={0} role="group" aria-label="Map of Vancouver Island. Use the place list for links. Arrow keys pan, plus and minus zoom.">
          <svg className="imap__svg" viewBox={ISLAND_VIEWBOX} style={{ "--k": 2.2 } as React.CSSProperties} focusable="false" aria-hidden>
            <defs>
              <path id={`${id}-coast`} d={ISLAND_PATH_FULL} />
              <symbol id={`${id}-fir`} overflow="visible">
                <path d="M0 -9 L4 -3 L2 -3 L5.5 3 L2.5 3 L2.5 6 L-2.5 6 L-2.5 3 L-5.5 3 L-2 -3 L-4 -3 Z" />
              </symbol>
            </defs>
            <rect className="imap__sea" x="-4000" y="-4000" width="9950" height="9140" />
            <g transform={ISLAND_FULL_TRANSFORM}>
              <use className="imap__shore" href={`#${id}-coast`} />
              <use className="imap__land" href={`#${id}-coast`} />
            </g>
            <g>
              {TREES.map(([x, y, k]) => (
                <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
                  <use className="imap-tree" href={`#${id}-fir`} style={{ "--s": k } as React.CSSProperties} />
                </g>
              ))}
            </g>
            {order.map((p) => {
              const g = (
                <g className={`imap-pin imap-pin--t${p.href ? 1 : 2}`} data-key={slug(p.name)} data-region={p.region} data-tier={p.href ? 1 : 2} data-name={p.name} data-x={p.x} data-y={p.y} transform={`translate(${p.x} ${p.y})`}>
                  <g className="imap-pin__s">
                    <circle className="imap-pin__hit" r="22" />
                    <circle className="imap-pin__ring" r="11" />
                    <circle className="imap-pin__dot" r="6.5" />
                    <text className="imap-pin__label" x="12" y="4">
                      {p.name}
                    </text>
                  </g>
                </g>
              );
              return p.href ? (
                <a key={p.name} href={p.href} aria-label={p.name}>
                  {g}
                </a>
              ) : (
                <g key={p.name}>{g}</g>
              );
            })}
            <g className="imap__clusters" />
          </svg>
          <div className="imap__ctl">
            <button type="button" data-act="in" aria-label="Zoom in">
              +
            </button>
            <button type="button" data-act="out" aria-label="Zoom out">
              −
            </button>
            <button type="button" data-act="reset" aria-label="Show the whole island">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
                <path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
          </div>
          <p className="imap__hint" aria-hidden>
            Hold Ctrl and scroll to zoom
          </p>
          <div className="imap__card" role="dialog" aria-label="Place" hidden>
            <button type="button" className="imap__x" aria-label="Close">
              ×
            </button>
            <p className="imap__reg" />
            <p className="imap__name" />
            <a className="imap__go" href="#">
              Open the guide
            </a>
          </div>
          <p className="imap__attr">
            <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">
              {ISLAND_ATTRIBUTION}
            </a>
          </p>
        </div>
        <nav className="imap__list" aria-label="Places on the map">
          {ISLAND_REGIONS.map((r) => {
            const items = places.filter((p) => p.region === r.id).sort((a, b) => Number(!!b.href) - Number(!!a.href) || a.name.localeCompare(b.name));
            if (!items.length) return null;
            return (
              <section key={r.id} className="imap__grp" data-region={r.id}>
                <Heading level={level}>{r.name}</Heading>
                <ul>
                  {items.map((p) => (
                    <li key={p.name} data-key={slug(p.name)} data-region={r.id}>
                      {p.href ? (
                        <a className="imap-li" href={p.href}>
                          <span className="imap-li__dot" aria-hidden />
                          {p.name}
                        </a>
                      ) : (
                        <span className="imap-li imap-li--plain">
                          <span className="imap-li__dot imap-li__dot--plain" aria-hidden />
                          {p.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          <p className="imap__none" hidden>
            No place matches that.
          </p>
        </nav>
      </div>
    </div>
  );
}
