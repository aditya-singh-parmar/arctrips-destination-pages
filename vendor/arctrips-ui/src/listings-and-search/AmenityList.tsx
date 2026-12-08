"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { Button } from "../buttons-and-links";
import { Dialog } from "../overlays";
import { Caption } from "../typography";
import { formatCount } from "../lib/format";
import { amenityIcon } from "./amenityIcons";

export type AmenityListProps = {
  amenities: string[];
  /** How many show before "Show all". */
  limit?: number;
  /** Two columns from md, or always one. */
  columns?: 1 | 2;
  /** The title of the all amenities dialog. */
  title?: string;
  /** amenities keeps one icon per item. included draws a check per item, for a trip, and can list what is not included. */
  variant?: "amenities" | "included";
  /** Included variant: things the price does not cover. */
  notIncluded?: string[];
};

/** Two columns only when more than four items, so a short list never leaves a gap. */
function Items({ items, columns, variant }: { items: string[]; columns: 1 | 2; variant: "amenities" | "included" }) {
  const wideList = columns === 2 && items.length > 4;
  return (
    <ul className={["grid gap-y-3", wideList ? "md:grid-cols-2 md:gap-x-12" : ""].filter(Boolean).join(" ")}>
      {items.map((name) => {
        const Icon = variant === "included" ? Check : amenityIcon(name);
        return (
          <li key={name} className={["flex gap-3 text-body text-neutral-800", variant === "included" ? "items-start" : "items-center"].join(" ")}>
            <Icon size={16} strokeWidth={2} aria-hidden="true" className={["shrink-0", variant === "included" ? "mt-1 text-azure-600" : "text-neutral-900"].join(" ")} />
            {name}
          </li>
        );
      })}
    </ul>
  );
}

function NotIncluded({ items }: { items: string[] }) {
  return (
    <div className="flex flex-col gap-3 border-t border-neutral-150 pt-4">
      <p className="text-control font-medium text-neutral-600">Not included</p>
      <ul className="flex flex-wrap gap-x-8 gap-y-2">
        {items.map((name) => (
          <li key={name} className="flex items-center gap-2 text-control text-neutral-600">
            <X size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What a listing includes, one icon per amenity. Shows the first few and the rest in a dialog. */
export default function AmenityList({ amenities, limit = 6, columns = 2, title = "What is included", variant = "amenities", notIncluded }: AmenityListProps) {
  const [open, setOpen] = useState(false);

  if (amenities.length === 0) return <Caption>The host has not listed amenities yet.</Caption>;

  const more = amenities.length > limit;
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex w-full flex-col gap-4 rounded-card border border-neutral-150 bg-paper p-6">
        <Items items={amenities.slice(0, limit)} columns={columns} variant={variant} />
        {notIncluded && notIncluded.length > 0 ? <NotIncluded items={notIncluded} /> : null}
      </div>
      {more ? (
        <>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            {`Show all ${formatCount(amenities.length, "amenity", "amenities")}`}
          </Button>
          <Dialog open={open} onClose={() => setOpen(false)} title={title}>
            <Items items={amenities} columns={columns} variant={variant} />
          </Dialog>
        </>
      ) : null}
    </div>
  );
}
