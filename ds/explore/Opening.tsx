"use client";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { MONTHS, span } from "./span";

const CROWD = ["", "quiet", "moderate", "busy", "the busiest time"];

export type OpeningTile = { id: string; name: string; best: number[]; good: number[]; photo: { src: string; alt: string }; href?: string };

/* The page is built once and read all year: it is built on the month of the build (next.config.ts), then the browser
   sets the reader's own. OPENING_SCRIPT, run before the opening is painted, hides the month parts while the two differ. */
const BUILT = Number(process.env.NEXT_PUBLIC_BUILD_MONTH);
const never = () => () => {};
const useThisMonth = () => useSyncExternalStore(never, () => new Date().getMonth() + 1, () => BUILT);

/**
 * A town's opening: its name and line, the curve of busy months a reader picks from, and photographs of what is best
 * in that month. A photograph takes the reader to that activity below, or to its page when it has an href.
 */
export function Opening({ children, crowds, says, tiles }: { children: ReactNode; crowds: number[]; says: string[]; tiles: OpeningTile[] }) {
  const now = useThisMonth();
  const [picked, setM] = useState<number>();
  const m = picked ?? now;
  const x = (i: number) => (i + 0.5) * 100, y = (v: number) => 84 - v * 18;
  const p = [[0, y(crowds[0])], ...crowds.map((v, i) => [x(i), y(v)]), [1200, y(crowds[11])]];
  const d = p.slice(1).reduce((s, q, i) => `${s}C${(p[i][0] + q[0]) / 2} ${p[i][1]} ${(p[i][0] + q[0]) / 2} ${q[1]} ${q[0]} ${q[1]}`, `M${p[0][0]} ${p[0][1]}`);
  const rank = (t: OpeningTile) => (t.href && t.best.length === 12 ? 0.5 : t.best.includes(m) ? 0 : t.good.includes(m) ? 1 : t.best.length ? 3 : 2);
  const show = tiles.map((t, i) => ({ t, k: rank(t) * 100 + i })).sort((a, b) => a.k - b.k).slice(0, 5).map((o) => o.t);
  const note = (t: OpeningTile) => (t.best.length === 12 ? "Best all year" : t.best.includes(m) ? `Best in ${MONTHS[m - 1]}` : t.good.includes(m) ? `Good in ${MONTHS[m - 1]}` : t.best.length ? `Best ${span(t.best)}` : "");
  const c = crowds[m - 1];
  /* "December is quiet." and what it brings; where the text opens on the same word, the two are one sentence. */
  const say = says[m - 1], own = /^(Quieter|Quiet|Busy)(?=[.,]| (for|on|and|with)\b)/.exec(say)?.[0];
  const lead = own ? `${MONTHS[m - 1]} is ${own.toLowerCase()}` : /^(Quiet|Busy|The (quiet|busi))/.test(say) ? `${MONTHS[m - 1]}.` : `${MONTHS[m - 1]} is ${CROWD[c]}.`, rest = own ? say.slice(own.length) : ` ${say}`;
  return (
    <section data-month={now} className="lm-open mx-auto w-full max-w-wrap px-gutter">
      <div className="lm-intro">
        {children}
        <div className="mt-5">
          <h2 className="text-subheading">When are you coming?</h2>
          <div className="lm-tide">
            <svg viewBox="0 0 1200 84" preserveAspectRatio="none" aria-hidden="true">
              <path d={`${d}V84H0Z`} fill="var(--color-azure-100)" />
              <path d={d} fill="none" stroke="var(--color-azure-600)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            <i className="lm-mark" style={{ left: `${((m - 0.5) / 12) * 100}%`, top: (y(c) * 78) / 84 }} />
            <div role="group" aria-label="Month" className="lm-months">
              {MONTHS.map((n, i) => (
                <button key={n} type="button" aria-label={`${n.slice(0, 3)}, ${CROWD[crowds[i]]}`} aria-pressed={m === i + 1} onClick={() => setM(i + 1)}>
                  <span className="sm:hidden">{n[0]}</span>
                  <span className="max-sm:hidden">{n.slice(0, 3)}</span>
                </button>
              ))}
            </div>
          </div>
          <p aria-live="polite" className={`lm-say${says.every((s) => s.length < 110) ? " lm-short" : ""} mt-2.5 max-w-[52ch] text-body text-neutral-700`}>
            <b className="font-semibold text-neutral-900">{lead}</b>{rest}
          </p>
        </div>
      </div>
      <div className={`lm-tiles lm-n${show.length}`}>
        {show.map((t, i) => (
          <a key={t.id} href={t.href ?? `#${t.id}`} className="lm-tile" onClick={(e) => t.href ? undefined : (e.preventDefault(), window.dispatchEvent(new CustomEvent("lm:go", { detail: t.id })))}>
            {/* eslint-disable-next-line @next/next/no-img-element -- sized by the tile; the source is already resized */}
            <img src={t.photo.src} alt={t.photo.alt} fetchPriority={i < 2 ? "high" : undefined} />
            <span>
              {t.name}
              {note(t) ? <small>{note(t)}</small> : null}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
