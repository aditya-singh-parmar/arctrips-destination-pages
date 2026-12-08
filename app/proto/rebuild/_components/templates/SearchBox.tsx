"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { Button } from "../../../../../ds/components/Button";
import { EmptyState } from "../../../../../ds/components/Content";
import { fieldClass } from "../../../../../ds/components/Controls";

export type SearchEntry = { kind: "Town" | "Guide" | "Itinerary"; title: string; text: string; href: string };

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/* Destination switching lives here and only here (D-3, D-6). The rebuild queries published records. */
export default function SearchBox({ entries }: { entries: SearchEntry[] }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const term = norm(q.trim());
    if (!term) return entries.filter((e) => e.kind === "Town");
    return entries.filter((e) => norm(`${e.title} ${e.text}`).includes(term));
  }, [q, entries]);
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <label className="flex flex-col gap-2">
        <span className="text-small font-medium text-neutral-900">Search</span>
        <span className="relative">
          <Search aria-hidden size={18} strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-600" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tofino, whale watching, three days" className={`${fieldClass} pl-11`} />
        </span>
      </label>
      <p aria-live="polite" className="text-small text-neutral-600 tabular-nums">
        {q.trim() ? `${results.length} ${results.length === 1 ? "result" : "results"} for "${q.trim()}"` : "All towns"}
      </p>
      {results.length ? (
        <ul className="flex flex-col border-t border-neutral-150">
          {results.map((r) => (
            <li key={r.href} className="border-b border-neutral-150">
              <Link href={r.href} className="group flex min-h-tap flex-col gap-1 rounded-control py-4 transition-colors duration-150 hover:bg-neutral-50 md:px-2">
                <span className="text-small text-neutral-600">{r.kind}</span>
                <span className="text-body font-semibold text-neutral-900 group-hover:underline group-hover:underline-offset-4">{r.title}</span>
                {r.text ? <span className="line-clamp-2 text-body text-neutral-600">{r.text}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={SearchX} heading={`Nothing matches "${q.trim()}"`} body="Try a town name, an activity or a trip length.">
          <Button onClick={() => setQ("")}>Clear the search</Button>
        </EmptyState>
      )}
    </div>
  );
}
