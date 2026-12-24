"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { Clock, Route, Utensils } from "lucide-react";
import { Segmented } from "../../../../ds/components/Controls";
import type { Photo } from "../../../../ds/cx";
import type { ItineraryPace } from "../../_lib/model";

const noop = () => () => {};

/* The pace switch and the timed days (D-23). One URL; ?pace=fast-paced opens the fast plan. */
export default function ItineraryDetail({ paces, photos, children }: { paces: { relaxed: ItineraryPace; fast?: ItineraryPace }; photos: Record<string, Photo>; children?: React.ReactNode }) {
  const fromUrl = useSyncExternalStore(
    noop,
    () => (new URLSearchParams(window.location.search).get("pace") === "fast-paced" ? "fast" : "relaxed"),
    () => "relaxed" as const,
  );
  const [chosen, setChosen] = useState<"relaxed" | "fast" | null>(null);
  const pace = chosen ?? fromUrl;
  const choose = (value: string) => {
    const next = value === "fast" ? "fast" : "relaxed";
    setChosen(next);
    const url = new URL(window.location.href);
    if (next === "fast") url.searchParams.set("pace", "fast-paced");
    else url.searchParams.delete("pace");
    window.history.replaceState(null, "", url);
  };
  const p = (pace === "fast" && paces.fast) || paces.relaxed;
  /* A photograph shows once in a plan, at the first stop that names its place. */
  const seen = new Set<string>();
  const shot = (name: string) => {
    const f = photos[name];
    return f && !seen.has(f.src) && seen.add(f.src) ? f : undefined;
  };
  /* Meal advice shows once: the plans repeat one sentence at every lunch and dinner. */
  const told = new Set<string>();
  const fresh = (text: string) => !told.has(text) && !!told.add(text);
  const half = Math.ceil(p.days.length / 2);
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-12">
      <div className="flex flex-col gap-5">
        {paces.fast ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold text-neutral-900">Choose a pace</p>
            <Segmented
              label="Pace"
              value={pace}
              onChange={choose}
              options={[
                { value: "relaxed", label: "Relaxed" },
                { value: "fast", label: "Fast-paced" },
              ]}
            />
          </div>
        ) : null}
        {p.meta !== p.name ? <p className="text-neutral-800">{p.meta}</p> : null}
        <dl className="border-t border-neutral-150">
          {p.overview.map((f) => (
            <div key={f.term} className="border-b border-neutral-150 py-2.5 sm:grid sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
              <dt className="font-semibold text-neutral-900">{f.term}</dt>
              <dd className="text-neutral-700">{f.value}</dd>
            </div>
          ))}
        </dl>
        {p.intro.filter((t) => t !== p.meta).map((t, i) => (
          <p key={i} className="text-neutral-800">{t}</p>
        ))}
      </div>
      {p.days.map((d, di) => (
        <div key={di} className="contents">
          {di === half && p.days.length > 1 ? children : null}
          <section aria-labelledby={`day-${di}`} className="flex flex-col gap-7 border-t border-neutral-150 pt-10">
            <div className="flex flex-col gap-1.5">
              <h2 id={`day-${di}`} className="text-heading">{d.heading}</h2>
              {d.overnight ? <p className="text-neutral-600">{`Overnight: ${d.overnight}`}</p> : null}
            </div>
            {d.slots.map((s) => ({ ...s, items: s.items.filter((it) => it.type !== "meal" || fresh(it.text)) })).filter((s) => s.items.length).map((s, si) => (
              <div key={si} className="flex flex-col gap-5">
                {s.slot ? <h3 className="text-subheading">{s.slot}</h3> : null}
                <ol className="flex flex-col gap-6">
                  {s.items.map((it, ii) => {
                    const photo = it.type === "stop" ? shot(it.name) : undefined, Name = s.slot ? "h4" : "h3";
                    return (
                      <li key={ii}>
                        {it.type === "stop" ? (
                          <div className="flex flex-col gap-2.5">
                            {photo ? (
                              <div className="lm-pic mb-1">
                                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 760px) 720px, 100vw" />
                              </div>
                            ) : null}
                            {it.name ? <Name className="font-semibold text-neutral-900">{it.name}</Name> : null}
                            {it.text.map((t, ti) => (
                              <p key={ti} className="text-neutral-800">{t}</p>
                            ))}
                            {it.notes.map((n, ni) => (
                              <p key={ni} className="text-neutral-800">
                                {n.label ? <span className="font-semibold text-neutral-900">{n.label}. </span> : null}
                                {n.text}
                              </p>
                            ))}
                            {it.allow ? (
                              <p className="flex items-center gap-2 text-neutral-600">
                                <Clock aria-hidden size={17} strokeWidth={1.75} className="shrink-0 text-azure-600" />
                                {`Allow ${it.allow.replace(/\.$/, "").toLowerCase()}`}
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <p className="flex items-start gap-3 rounded-control bg-neutral-50 px-4 py-3 text-neutral-700">
                            {it.type === "travel" ? <Route aria-hidden size={18} strokeWidth={1.75} className="mt-1 shrink-0 text-azure-600" /> : <Utensils aria-hidden size={18} strokeWidth={1.75} className="mt-1 shrink-0 text-azure-600" />}
                            <span>
                              {it.type === "meal" ? <span className="font-semibold text-neutral-900">{it.label}. </span> : null}
                              {it.text}
                            </span>
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </section>
        </div>
      ))}
      {p.alts.length ? (
        <section aria-labelledby="other-places" className="border-t border-neutral-150 pt-10">
          <h2 id="other-places" className="mb-6 text-heading">Other places to visit</h2>
          <ul>
            {p.alts.map((a) => (
              <li key={a.name} className="border-t border-neutral-150 py-4 first:border-0 first:pt-0">
                <p className="font-semibold text-neutral-900">{a.name}</p>
                <p className="text-neutral-800">{a.text}</p>
                {a.allow ? <p className="text-neutral-600">{`Allow ${a.allow.replace(/\.$/, "").toLowerCase()}`}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {p.tips.length ? (
        <section aria-labelledby="tips" className="border-t border-neutral-150 pt-10">
          <h2 id="tips" className="mb-6 text-heading">Tips</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-neutral-800 marker:text-azure-600">
            {p.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
