"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Maximize2, Minimize2, Minus, Plus } from "lucide-react";
import { cx } from "../cx";
import { pinIcon } from "./icons";
import type { LL, LiveMap, Pin } from "./map";
import type { Spot } from "./types";

export type MapHandle = LiveMap | null;

export const toPin = (s: Spot): Pin => ({ id: s.id, name: s.name, at: s.at!, icon: pinIcon(s.icon), town: s.town, quiet: s.quiet });

/** The photo card a pin opens. Built as DOM because the map owns it. */
export function spotCard(s: Spot): HTMLElement {
  const el = document.createElement("div");
  el.className = "lm-card";
  if (s.photo) {
    const i = document.createElement("img");
    i.src = s.photo.src;
    i.alt = s.photo.alt;
    el.append(i);
  }
  const box = document.createElement("div"), b = document.createElement("b");
  b.textContent = s.name;
  box.append(b);
  if (s.tag) {
    const p = document.createElement("p");
    p.textContent = s.tag;
    box.append(p);
  }
  if (s.href) {
    const a = document.createElement("a");
    a.href = s.href;
    a.textContent = s.cta ?? `Explore ${s.name}`;
    box.append(a);
  }
  el.append(box);
  return el;
}

/**
 * The map's frame: waits until it is near the screen, then loads. Holds the zoom, full-screen and "Follow the page"
 * controls. When the map cannot load it says so and the list beside it carries on.
 */
export function MapBox({ map, start, regions = false, lost = false, onFollow, onReady, onPin, onMove, onRegion, onFull }: { map: RefObject<MapHandle>; start: LL[]; regions?: boolean; lost?: boolean; onFollow?: () => void; onReady: () => void; onPin: (id: string) => void; onMove: () => void; onRegion?: (r: string) => void; onFull?: (on: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null), gl = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"wait" | "live" | "fail">("wait");
  const [full, setFull] = useState(false);
  const cb = useRef({ onReady, onPin, onMove, onRegion, start });
  useEffect(() => {
    cb.current = { onReady, onPin, onMove, onRegion, start };
  });

  useEffect(() => {
    let gone = false;
    const host = box.current!, target = gl.current!;
    const load = async () => {
      try {
        const { createMap } = await import("./map");
        if (gone) return;
        const family = getComputedStyle(host).fontFamily.split(",")[0].replace(/["']/g, "").trim();
        const m = await createMap(target, { font: family, start: cb.current.start, regions, onPin: (id) => cb.current.onPin(id), onMove: () => cb.current.onMove(), onRegion: (r) => cb.current.onRegion?.(r) });
        if (gone) return m.destroy();
        map.current = m;
        setState("live");
        cb.current.onReady();
      } catch {
        if (!gone) setState("fail");
      }
    };
    const eye = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (eye.disconnect(), void load()), { rootMargin: "600px" });
    eye.observe(host);
    return () => {
      gone = true;
      eye.disconnect();
      map.current?.destroy();
      map.current = null;
    };
  }, [map, regions]);

  useEffect(() => {
    map.current?.free(full);
    onFull?.(full);
    document.documentElement.style.overflow = full ? "hidden" : "";
    if (!full) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("keydown", esc);
      document.documentElement.style.overflow = "";
    };
  }, [full, map, onFull]);

  return (
    <section ref={box} aria-label="Map" data-state={state} className={cx("lm-map", full && "lm-fullscreen")}>
      <div ref={gl} className="lm-gl" />
      <p className="lm-wait" role="status">{state === "fail" ? "The map could not load here. Everything else on the page still works." : "Loading the map"}</p>
      {state === "live" ? (
        <>
          {lost && onFollow ? (
            <button type="button" className="lm-follow" onClick={onFollow}>
              Follow the page
            </button>
          ) : null}
          <div className="lm-ctl" style={{ top: 12 }}>
            <button type="button" aria-label={full ? "Shrink the map" : "Expand the map"} aria-pressed={full} onClick={() => setFull(!full)}>
              {full ? <Minimize2 aria-hidden size={18} strokeWidth={1.75} /> : <Maximize2 aria-hidden size={18} strokeWidth={1.75} />}
            </button>
          </div>
          <div className="lm-ctl lm-zoom" style={{ bottom: 12 }}>
            <button type="button" aria-label="Zoom in" onClick={() => map.current?.zoom(1)}>
              <Plus aria-hidden size={18} strokeWidth={1.75} />
            </button>
            <button type="button" aria-label="Zoom out" onClick={() => map.current?.zoom(-1)}>
              <Minus aria-hidden size={18} strokeWidth={1.75} />
            </button>
          </div>
          <small className="lm-osm">
            <span className="max-sm:hidden">© <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> </span>© <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>
          </small>
        </>
      ) : null}
    </section>
  );
}
