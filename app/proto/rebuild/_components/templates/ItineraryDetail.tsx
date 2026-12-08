"use client";

import { useState, useSyncExternalStore } from "react";
import { Clock, Route, Utensils } from "lucide-react";
import { SegmentedControl } from "@arctrips/ui/buttons-and-links";
import { DefinitionList } from "@arctrips/ui/data-display";
import type { ItineraryPace } from "../../_lib/model";

const noop = () => () => {};

/* The pace switch and the timed days (D-23). One URL; ?pace=fast-paced opens the fast plan. */
export default function ItineraryDetail({ paces }: { paces: { relaxed: ItineraryPace; fast?: ItineraryPace } }) {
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
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6 rounded-card p-6 ring-1 ring-neutral-900/10">
        {paces.fast ? (
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-control font-medium text-neutral-900">Pace</p>
          <SegmentedControl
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
        <p className="text-body text-neutral-800">{p.meta}</p>
        <DefinitionList layout="columns" items={p.overview.map((f) => ({ term: f.term, description: f.value }))} valueWeight="regular" />
      </div>
      {p.intro.length ? (
        <div className="flex max-w-measure flex-col gap-4">
          {p.intro.map((t, i) => (
            <p key={i} className="text-body text-neutral-800">
              {t}
            </p>
          ))}
        </div>
      ) : null}
      {p.days.map((d, di) => (
        <section key={di} aria-labelledby={`day-${di}`} className="flex flex-col gap-8 border-t border-neutral-150 pt-12">
          <div className="flex flex-col gap-2">
            <h2 id={`day-${di}`} className="text-title-lg font-bold text-neutral-900">
              {d.heading}
            </h2>
            {d.overnight ? <p className="text-control text-neutral-600">Overnight: {d.overnight}</p> : null}
          </div>
          {d.slots.map((s) => (
            <div key={s.slot} className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] lg:gap-12">
              {s.slot ? <h3 className="text-subtitle font-semibold text-neutral-900">{s.slot}</h3> : <span aria-hidden="true" />}
              <ol className="flex max-w-measure flex-col gap-6">
                {s.items.map((it, ii) => (
                  <li key={ii}>
                    {it.type === "stop" ? (
                      <div className="flex flex-col gap-2">
                        {it.name ? <h4 className="text-body font-semibold text-neutral-900">{it.name}</h4> : null}
                        {it.text.map((t, ti) => (
                          <p key={ti} className="text-body text-neutral-800">
                            {t}
                          </p>
                        ))}
                        {it.notes.map((n, ni) => (
                          <p key={ni} className="text-body text-neutral-800">
                            {n.label ? <span className="font-semibold text-neutral-900">{n.label}. </span> : null}
                            {n.text}
                          </p>
                        ))}
                        {it.allow ? (
                          <p className="inline-flex items-center gap-2 text-control text-neutral-600">
                            <Clock aria-hidden="true" size={16} strokeWidth={2} />
                            Allow {it.allow.replace(/\.$/, "").toLowerCase()}
                          </p>
                        ) : null}
                      </div>
                    ) : it.type === "travel" ? (
                      <p className="flex items-start gap-2 text-control text-neutral-600">
                        <Route aria-hidden="true" size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
                        {it.text}
                      </p>
                    ) : (
                      <p className="flex items-start gap-2 text-body text-neutral-800">
                        <Utensils aria-hidden="true" size={16} strokeWidth={2} className="mt-1 shrink-0 text-neutral-600" />
                        <span>
                          <span className="font-semibold text-neutral-900">{it.label}. </span>
                          {it.text}
                        </span>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      ))}
      {p.alts.length ? (
        <section aria-labelledby="other-places" className="flex flex-col gap-6 border-t border-neutral-150 pt-12">
          <h2 id="other-places" className="text-title-lg font-bold text-neutral-900">
            Other places
          </h2>
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {p.alts.map((a) => (
              <li key={a.name} className="flex flex-col gap-1">
                <p className="text-body font-semibold text-neutral-900">{a.name}</p>
                <p className="text-body text-neutral-800">{a.text}</p>
                {a.allow ? <p className="text-control text-neutral-600">Allow {a.allow.replace(/\.$/, "").toLowerCase()}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {p.tips.length ? (
        <section aria-labelledby="tips" className="flex flex-col gap-6 border-t border-neutral-150 pt-12">
          <h2 id="tips" className="text-title-lg font-bold text-neutral-900">
            Tips
          </h2>
          <ul className="flex max-w-measure list-disc flex-col gap-2 pl-6 text-body text-neutral-800">
            {p.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
