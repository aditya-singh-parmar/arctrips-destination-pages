"use client";
import Image from "next/image";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ChevronDown, SearchX } from "lucide-react";
import { Button } from "../../../../ds/components/Button";
import { EmptyState } from "../../../../ds/components/Content";
import type { Photo } from "../../../../ds/cx";

export type IndexTrip = { slug: string; name: string; place: string; towns: string[]; days: number; interest?: string; region: string; paces: string[]; hero: Photo; href: string };
export type PlaceOption = { region: string; towns: { id: string; name: string }[] };

const LENGTHS: [string, string, (d: number) => boolean][] = [
  ["1", "1 day", (d) => d === 1],
  ["2-3", "2 to 3 days", (d) => d >= 2 && d <= 3],
  ["4-6", "4 to 6 days", (d) => d >= 4 && d <= 6],
  ["7", "A week or more", (d) => d >= 7],
];

/* Three to a row; when the last row would end short, the last cards stand two to a row, so no row has a hole. */
const half = (i: number, n: number) => i >= n - (n % 3 === 2 ? 2 : n % 3 === 1 ? Math.min(4, n) : 0);

function Pick({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium text-neutral-900">{label}</label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-12 w-full cursor-pointer appearance-none rounded-control bg-paper pr-10 pl-4 text-body text-neutral-900 ring-1 ring-neutral-300 ring-inset hover:ring-neutral-600 focus:ring-2 focus:ring-azure-600 focus:outline-none">
          {children}
        </select>
        <ChevronDown aria-hidden size={18} strokeWidth={1.75} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-neutral-600" />
      </div>
    </div>
  );
}

/* One card per trip; Destination, Interest, Duration and Pace narrow them (Herm). The pace carries into the trip. */
export default function ItineraryIndex({ trips, interests, places }: { trips: IndexTrip[]; interests: string[]; places: PlaceOption[] }) {
  const [place, setPlace] = useState(""), [interest, setInterest] = useState(""), [len, setLen] = useState(""), [pace, setPace] = useState("");
  const shown = useMemo(() => trips.filter((t) => (!place || t.towns.includes(place)) && (!interest || t.interest === interest) && (!len || LENGTHS.find((l) => l[0] === len)![2](t.days)) && (!pace || t.paces.includes(pace))), [trips, place, interest, len, pace]);
  const on = place || interest || len || pace;
  /* Until something is chosen, the trips stand by region, the west coast first. */
  const groups = on ? [{ name: "", list: shown }] : [...new Set([...places.map((p) => p.region), "Around Vancouver Island", "Across British Columbia"])].map((name) => ({ name, list: shown.filter((t) => t.region === name) })).filter((g) => g.list.length);
  const clear = () => (setPlace(""), setInterest(""), setLen(""), setPace(""));
  return (
    <div className="flex flex-col gap-14">
      <div className="rounded-card bg-azure-100 p-5 md:p-6">
        <div className="flex min-h-tap items-center justify-between gap-4">
          <h2 className="text-subheading">Find your next journey</h2>
          {on ? <button type="button" onClick={clear} className="min-h-tap cursor-pointer font-medium text-azure-700 hover:underline">Clear filters</button> : null}
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Pick label="Destination" value={place} onChange={setPlace}>
            <option value="">All destinations</option>
            {places.map((p) => (
              <optgroup key={p.region} label={p.region}>
                {p.towns.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </optgroup>
            ))}
          </Pick>
          <Pick label="Interest" value={interest} onChange={setInterest}>
            <option value="">All interests</option>
            {interests.map((i) => <option key={i}>{i}</option>)}
          </Pick>
          <Pick label="Duration" value={len} onChange={setLen}>
            <option value="">Any duration</option>
            {LENGTHS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </Pick>
          <Pick label="Pace" value={pace} onChange={setPace}>
            <option value="">Any pace</option>
            <option value="relaxed">Relaxed</option>
            <option value="fast">Fast-paced</option>
          </Pick>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{`${shown.length} itineraries shown`}</p>
      {shown.length ? groups.map((g) => (
        <section key={g.name} aria-label={g.name || "Itineraries"}>
        {g.name ? <h2 className="mb-6 text-heading">{g.name}</h2> : null}
        <ul className="grid grid-cols-1 gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-6">
          {g.list.map((t, i) => (
            <li key={t.slug} className={`${half(i, g.list.length) ? "lg:col-span-3" : "lg:col-span-2"} ${g.list.length % 2 && !i ? "sm:max-lg:col-span-2" : ""} group relative flex flex-col gap-4 rounded-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-azure-600`}>
              <div className={`lm-pic ${half(i, g.list.length) ? "lg:aspect-2/1" : ""} ${g.list.length % 2 && !i ? "sm:max-lg:aspect-2/1" : ""}`}>
                <Image src={t.hero.src} alt={t.hero.alt} fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="motion-safe:group-hover:scale-[1.04]" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-azure-700">{t.place}</p>
                <p className="text-neutral-600 tabular-nums">{`${t.days} ${t.days === 1 ? "day" : "days"}`}</p>
                <h3 className="mt-1 text-subheading">
                  <Link href={pace === "fast" ? `${t.href}?pace=fast-paced` : t.href} className="after:absolute after:inset-0 after:content-[''] group-hover:underline focus-visible:outline-none">{t.name}</Link>
                </h3>
              </div>
            </li>
          ))}
        </ul>
        </section>
      )) : (
        <EmptyState icon={SearchX} heading="No itineraries match" body="Try another destination, a different length or any pace.">
          <Button onClick={clear}>Show all itineraries</Button>
        </EmptyState>
      )}
    </div>
  );
}
