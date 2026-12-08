"use client";

import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { Button } from "../../../../../ds/components/Button";
import { DestinationCard } from "../../../../../ds/components/Cards";
import { EmptyState } from "../../../../../ds/components/Content";
import { Chips, Segmented } from "../../../../../ds/components/Controls";
import { Grid } from "../../../../../ds/components/Section";
import type { Photo } from "../../../../../ds/cx";

export type IndexTrip = { slug: string; title: string; days: number; interest?: string; towns: string; hero: Photo; href: string };

const LENGTHS = [
  { value: "any", label: "Any length" },
  { value: "1", label: "1 day" },
  { value: "2-3", label: "2 to 3 days" },
  { value: "4-6", label: "4 to 6 days" },
  { value: "7+", label: "A week or more" },
];
const fits = (days: number, len: string) =>
  len === "any" || (len === "1" && days === 1) || (len === "2-3" && days >= 2 && days <= 3) || (len === "4-6" && days >= 4 && days <= 6) || (len === "7+" && days >= 7);

/* The itineraries index (D-23): one card per trip; length, interest and pace filter it, and the pace carries into the trip. */
export default function ItineraryIndex({ trips, interests }: { trips: IndexTrip[]; interests: string[] }) {
  const [len, setLen] = useState("any");
  const [interest, setInterest] = useState("all");
  const [pace, setPace] = useState("relaxed");
  const shown = useMemo(() => trips.filter((t) => fits(t.days, len) && (interest === "all" || t.interest === interest)), [trips, len, interest]);
  const reset = () => {
    setLen("any");
    setInterest("all");
  };
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 border-b border-neutral-150 pb-8">
        <div className="flex flex-col gap-2">
          <p id="f-length" className="text-small font-medium text-neutral-900">
            Length
          </p>
          <Chips label="Length" options={LENGTHS} value={len} onChange={setLen} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-small font-medium text-neutral-900">Interest</p>
          <Chips label="Interest" options={[{ value: "all", label: "All interests" }, ...interests.map((i) => ({ value: i, label: i }))]} value={interest} onChange={setInterest} />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-small font-medium text-neutral-900">Pace</p>
          <div>
            <Segmented
              label="Pace"
              value={pace}
              onChange={setPace}
              options={[
                { value: "relaxed", label: "Relaxed" },
                { value: "fast", label: "Fast-paced" },
              ]}
            />
          </div>
        </div>
      </div>
      <p aria-live="polite" className="text-small text-neutral-600 tabular-nums">
        {`Showing ${shown.length} of ${trips.length} itineraries, ${pace === "fast" ? "fast-paced" : "relaxed"} plans`}
      </p>
      {shown.length ? (
        <Grid cols={3}>
          {shown.map((t) => (
            <li key={t.slug}>
              <DestinationCard photo={t.hero} title={t.title} meta={`${t.days} ${t.days === 1 ? "day" : "days"}${t.interest ? `, ${t.interest.toLowerCase()}` : ""}`} text={t.towns} href={pace === "fast" ? `${t.href}?pace=fast-paced` : t.href} cta="View itinerary" />
            </li>
          ))}
        </Grid>
      ) : (
        <EmptyState icon={SearchX} heading="No itineraries match" body="Try a different length or interest.">
          <Button variant="secondary" onClick={reset}>
            Show all itineraries
          </Button>
        </EmptyState>
      )}
    </div>
  );
}
