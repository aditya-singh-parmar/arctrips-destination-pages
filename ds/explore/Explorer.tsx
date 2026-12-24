"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Map as MapIcon } from "lucide-react";
import { cx } from "../cx";
import { MapBox, spotCard, toPin, type MapHandle } from "./MapBox";
import type { Group, Spot, Tab } from "./types";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sel = (id: string) => `[data-p="${CSS.escape(id)}"]`;

/**
 * A list of places with the map beside it. The map follows the section being read; a place shows itself on the map;
 * a pin shows its card and its place in the list. Taking hold of the map stops the following until "Follow the page".
 * The list is server-rendered markup: sections carry data-g, places data-p, and a place's name is button[data-pin].
 * `each` follows single places (an activity page) instead of sections (a town page).
 */
export function Explorer({ groups, spots, towns = [], tabs, current, where, each = false, children }: { groups: Group[]; spots: Spot[]; towns?: Spot[]; tabs: Tab[]; current?: string; where?: { label: string; href: string }; each?: boolean; children: ReactNode }) {
  const root = useRef<HTMLElement>(null), row = useRef<HTMLElement>(null), map = useRef<MapHandle>(null);
  const [wide, setWide] = useState(false), [lost, setLost] = useState(false), [at, setAt] = useState(current ?? groups[0]?.id ?? "");
  const now = useRef({ focus: each ? "" : (groups[0]?.id ?? ""), hold: 0, follow: true, full: false, wide: false });
  const byId = useMemo(() => new Map([...towns, ...spots].map((s) => [s.id, s])), [spots, towns]);
  const byGroup = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const dots = useMemo(() => spots.filter((s) => s.at && !s.town && s.icon !== "town").map((s) => ({ id: s.id, at: s.at! })), [spots]);

  const look = useCallback((id: string, move = true) => {
    const g = byGroup.get(id) ?? groups[0], m = map.current;
    if (!g || !m) return;
    m.show([...g.pins.map((p) => byId.get(p)).filter((s): s is Spot => !!s?.at), ...towns.filter((t) => t.at && !g.pins.includes(t.id))].map(toPin), dots);
    if (move) m.fit(g.at, g.max, g.pad);
  }, [byGroup, byId, dots, groups, towns]);

  const mark = useCallback((id: string) => {
    root.current?.querySelectorAll(".lm-place.on,.lm-row.on,.lm-full.on").forEach((e) => e.classList.remove("on"));
    if (id) root.current?.querySelector(sel(id))?.classList.add("on");
  }, []);

  const open = useCallback((id: string, fly: boolean) => {
    const s = byId.get(id), m = map.current;
    if (!s?.at || !m) return;
    m.hot(id);
    if (fly) m.fit([s.at], 12.6, window.innerWidth > 860 ? { top: 330, bottom: 70, left: 150, right: 150 } : undefined);
    m.popup(s.at, spotCard(s), fly);
    mark(id);
  }, [byId, mark]);

  const stop = useCallback(() => {
    if (!now.current.follow) return;
    now.current.follow = false;
    setLost(true);
  }, []);
  const resume = useCallback(() => {
    now.current.follow = true;
    setLost(false);
    map.current?.popup();
    const f = now.current.focus, s = each && f ? byId.get(f) : undefined;
    if (s?.at) map.current?.fit([s.at], 12.8);
    else look(each ? groups[0].id : f);
  }, [byId, each, groups, look]);

  const jump = useCallback((id: string) => {
    const g = root.current?.querySelector<HTMLElement>(`[data-g="${CSS.escape(id)}"]`), tools = root.current?.querySelector<HTMLElement>(".lm-tools"), box = root.current?.querySelector<HTMLElement>(".lm-slot");
    if (!g || !tools) return;
    const n = now.current;
    n.follow = true;
    n.focus = id;
    n.hold = Date.now() + 1100;
    setLost(false);
    setAt(id);
    map.current?.popup();
    look(id);
    const under = 64 + tools.offsetHeight + (window.innerWidth < 861 && !n.wide ? (box?.offsetHeight ?? 0) : 0) + 24;
    window.scrollTo({ top: g.getBoundingClientRect().top + window.scrollY + parseFloat(getComputedStyle(g).paddingTop) - under, behavior: calm() ? "auto" : "smooth" });
  }, [look]);

  /* Which section, or which place, is being read. */
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const n = now.current, el = root.current;
      if (!el || Date.now() < n.hold || n.full) return;
      const tools = el.querySelector<HTMLElement>(".lm-tools")!, box = el.querySelector<HTMLElement>(".lm-slot")!;
      const line = window.innerWidth < 861 && !n.wide ? tools.getBoundingClientRect().bottom + box.offsetHeight + 90 : window.innerHeight * 0.52;
      let f = n.focus;
      if (each) {
        f = "";
        for (const e of el.querySelectorAll<HTMLElement>(".lm-full")) {
          const r = e.getBoundingClientRect(), id = e.dataset.p ?? "";
          if (r.top < line && r.bottom > line - r.height * 0.2 && byId.get(id)?.at) {
            f = id;
            break;
          }
        }
        if (f === n.focus) return;
        n.focus = f;
        map.current?.popup();
        map.current?.hot(f);
        if (n.follow) {
          if (f) map.current?.fit([byId.get(f)!.at!], 12.8);
          else look(groups[0].id);
        }
        return;
      }
      const G = [...el.querySelectorAll<HTMLElement>("[data-g]")];
      if (G.length && G[0].getBoundingClientRect().top >= line) f = G[0].dataset.g!;
      for (const g of G) if (g.getBoundingClientRect().top < line) f = g.dataset.g!;
      if (f === n.focus) return;
      n.focus = f;
      setAt(f);
      map.current?.popup();
      look(f, n.follow);
    };
    const on = () => {
      raf ||= requestAnimationFrame(read);
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("scrollend", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("scrollend", on);
    };
  }, [byId, each, groups, look]);

  /* Keep the current tab in sight; move the row only, never the page. */
  useEffect(() => {
    const r = row.current, a = r?.querySelector<HTMLElement>("[aria-current]");
    if (r && a) r.scrollTo({ left: a.getBoundingClientRect().left - r.getBoundingClientRect().left + r.scrollLeft - Math.max(16, (r.clientWidth - a.offsetWidth) / 2), behavior: calm() ? "auto" : "smooth" });
  }, [at]);

  /* The opening's photo tiles ask for a section by id. */
  useEffect(() => {
    const go = (e: Event) => jump((e as CustomEvent<string>).detail);
    window.addEventListener("lm:go", go);
    const h = window.location.hash.slice(1);
    if (h && byGroup.has(h)) requestAnimationFrame(() => jump(h));
    return () => window.removeEventListener("lm:go", go);
  }, [byGroup, jump]);

  const layout = (w: boolean) => {
    now.current.wide = w;
    setWide(w);
  };
  const press = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-pin]")?.dataset.pin;
    if (!id) return;
    if (now.current.wide) {
      layout(false);
      now.current.hold = Date.now() + 600;
      requestAnimationFrame(() => root.current?.querySelector(sel(id))?.scrollIntoView({ block: "center" }));
    }
    stop();
    open(id, true);
  };
  const over = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const id = (e.target as HTMLElement).closest<HTMLElement>("[data-p]")?.dataset.p;
    if (id) map.current?.hot(id);
  };
  const fromMap = (id: string) => {
    /* A dot belongs to another section: that section becomes the current one. */
    const g = each ? undefined : (groups.find((x) => x.pins.includes(id))?.id ?? byId.get(id)?.icon);
    if (g && g !== now.current.focus && byGroup.has(g)) {
      now.current.focus = g;
      setAt(g);
      look(g, false);
    }
    stop();
    open(id, false);
    const e = root.current?.querySelector(sel(id));
    if (!e || now.current.full) return;
    now.current.hold = Date.now() + 900;
    e.scrollIntoView({ block: window.innerWidth <= 860 ? "start" : "center", behavior: calm() ? "auto" : "smooth" });
  };
  const onFull = useCallback((on: boolean) => {
    now.current.full = on;
  }, []);

  return (
    <section ref={root} className={cx(wide && "lm-wide")}>
      <div className="lm-tools">
        <div className="mx-auto max-w-wrap px-gutter">
          {where ? (
            <Link href={where.href} className="lm-where">
              <MapIcon aria-hidden size={18} strokeWidth={1.75} />
              <span>{where.label}</span>
            </Link>
          ) : null}
          <nav ref={row} aria-label={each ? "Things to do" : "On this page"} className="lm-tabs">
            <ul>
              {tabs.map((t) => (
                <li key={t.id}>
                  {each ? (
                    <Link href={t.href} aria-current={t.id === current ? "page" : undefined}>{t.label}</Link>
                  ) : (
                    <a href={t.href} aria-current={t.id === at ? "true" : undefined} onClick={(e) => (e.preventDefault(), jump(t.id))}>{t.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div role="group" aria-label="Layout" className="lm-seg">
            <button type="button" aria-pressed={!wide} onClick={() => layout(false)}>Map</button>
            <button type="button" aria-pressed={wide} onClick={() => layout(true)}>Photos</button>
          </div>
        </div>
      </div>
      <div className="lm-grid mx-auto max-w-wrap px-gutter">
        <div className="lm-list" onClick={press} onPointerOver={over}>{children}</div>
        <div className="lm-slot">
          <MapBox map={map} start={(byGroup.get(at) ?? groups[0]).at} lost={lost} onFollow={resume} onReady={() => look(each ? groups[0].id : now.current.focus)} onPin={fromMap} onMove={stop} onFull={onFull} />
        </div>
      </div>
    </section>
  );
}
