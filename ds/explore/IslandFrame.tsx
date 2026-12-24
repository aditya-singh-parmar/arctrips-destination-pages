"use client";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { MapBox, spotCard, toPin, type MapHandle } from "./MapBox";
import type { LL } from "./map";
import type { Spot } from "./types";

/* Clear of the zoom buttons at the right. */
const ROOM = { top: 44, bottom: 64, left: 24, right: 84 };

export type FrameTown = { name: string; href?: string; spot: string };
export type FrameRegion = { id: string; name: string; box: LL[]; towns: FrameTown[] };

/**
 * Vancouver Island in one frame: the map with its regions at the left, every town at the right (Sam). A region is
 * chosen on the map or in the list; a town marks itself in both. The list is plain links, so it works without the map.
 */
export function IslandFrame({ regions, spots, island }: { regions: FrameRegion[]; spots: Spot[]; island: LL[] }) {
  const map = useRef<MapHandle>(null), list = useRef<HTMLDivElement>(null);
  const [region, setRegion] = useState(""), [hot, setHot] = useState("");
  const byId = useMemo(() => new Map(spots.map((s) => [s.id, s])), [spots]);
  const draw = useCallback((r: string) => map.current?.show(spots.filter((s) => s.at).map(toPin), [], r), [spots]);

  const choose = (r: string) => {
    const next = r === region ? "" : r, box = regions.find((x) => x.id === next)?.box;
    setRegion(next);
    map.current?.popup();
    draw(next);
    map.current?.fit(box ?? island, box ? 8.3 : 8, ROOM);
    const el = list.current?.querySelector<HTMLElement>(`[data-r="${next}"]`), L = list.current;
    if (el && L && L.scrollHeight > L.clientHeight) L.scrollTo({ top: el.offsetTop - L.offsetTop, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const point = (id: string) => {
    setHot(id);
    map.current?.hot(id);
  };
  const open = (id: string) => {
    const s = byId.get(id);
    if (!s?.at) return;
    point(id);
    map.current?.popup(s.at, spotCard(s));
  };
  return (
    <div className="lm-frame">
      <MapBox map={map} start={island} regions onReady={() => (draw(region), map.current?.fit(island, 8, ROOM))} onPin={open} onMove={() => {}} onRegion={choose} />
      <div ref={list} className="lm-towns" role="group" aria-label="Towns by region">
        {regions.map((r) => (
          <section key={r.id} data-r={r.id} className={r.id === region ? "on" : undefined}>
            <h3>
              <button type="button" aria-pressed={r.id === region} onClick={() => choose(r.id)} className="flex min-h-tap w-full cursor-pointer items-center text-start font-semibold text-neutral-900 hover:text-azure-700">
                {r.name}
              </button>
            </h3>
            <ul>
              {r.towns.map((t) => (
                <li key={t.name} className={t.href ? undefined : "none"} onPointerEnter={() => point(t.spot)} onPointerLeave={() => point("")}>
                  {t.href ? (
                    <Link href={t.href} className={hot === t.spot ? "hot" : undefined} onFocus={() => point(t.spot)}>
                      <i aria-hidden />
                      {t.name}
                    </Link>
                  ) : (
                    <span>
                      <i aria-hidden />
                      {t.name}
                      <small>No guide yet</small>
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {r.towns.some((t) => !t.href) ? <p className="lm-none">{`No guide yet: ${r.towns.filter((t) => !t.href).map((t) => t.name).join(", ")}`}</p> : null}
          </section>
        ))}
      </div>
    </div>
  );
}
