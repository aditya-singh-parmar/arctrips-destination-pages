/* The list with the map beside it, for the province, the destinations page and a region: a section per region or
   town, laid out as the town page lays out its activities (D-50, D-51). */
import Image from "next/image";
import { ArrowLink } from "../../../ds/components/Button";
import { Wrap } from "../../../ds/components/Section";
import { Explorer } from "../../../ds/explore/Explorer";
import type { Destination } from "../_lib/model";
import { legPhotos, legsExplorer, townSpots, type Leg, type Stop } from "../_lib/explore";
import { StayStrip } from "./Booking";

const Name = ({ s }: { s: Stop }) => (
  <button type="button" className="lm-name" data-pin={s.id} disabled={!s.at}>
    {s.name}
  </button>
);
/* Above the button that covers the whole entry. */
const Go = ({ s }: { s: Stop }) => (s.href ? <ArrowLink href={s.href} className="relative z-1 min-h-tap w-fit">{`Explore ${s.name}`}</ArrowLink> : null);

/* Two photographs side by side, then every town or place in one column, all in the same row (D-49). */
function Leg({ l }: { l: Leg }) {
  const pair = legPhotos(l), above = new Set(pair.map((p) => p.src)), rest = l.stops.map((s) => (s.photo && above.has(s.photo.src) ? { ...s, photo: undefined } : s));
  return (
    <section data-g={l.id} id={l.id} className="lm-group">
      <h3 className="text-subheading">{l.name}</h3>
      {l.text ? <p className="mt-2 max-w-lede text-neutral-600">{l.text}</p> : null}
      <div className={`lm-pair${pair.length === 1 ? " one" : ""}`}>
        {pair.map((p) => (
          <div key={p.src} className="lm-pic">
            <Image src={p.src} alt={p.alt} fill sizes="(min-width: 860px) 300px, 50vw" />
          </div>
        ))}
      </div>
      {rest.length ? (
        <ul className="mt-4">
          {rest.map((s) => (
            <li key={s.id} data-p={s.id} className="lm-row">
              {/* eslint-disable-next-line @next/next/no-img-element -- a 96px thumbnail in a flex row */}
              {s.photo ? <img src={s.photo.src} alt="" loading="lazy" /> : null}
              <div className="flex-1">
                <Name s={s} />
                {s.text ? <p className="leading-[1.45] text-neutral-600">{s.text}</p> : null}
                <Go s={s} />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {l.more ? (
        <p className="mt-2">
          <ArrowLink href={l.more.href} className="min-h-tap">{l.more.label}</ArrowLink>
        </p>
      ) : null}
    </section>
  );
}

export function Around({ heading, lede = "The map follows as you read. Select a place to see where it is.", legs, stays, where, id }: { heading?: string; lede?: string; legs: Leg[]; stays: Pick<Destination, "id" | "name">; where?: { label: string; href: string }; id?: string }) {
  const { groups, spots } = legsExplorer(legs), mid = Math.min(2, legs.length - 1);
  return (
    <div id={id}>
      {heading ? (
        <Wrap>
          <div className="grid gap-3 border-t border-neutral-150 pt-10 pb-6">
            <h2 className="text-heading">{heading}</h2>
            <p className="max-w-lede text-neutral-600">{lede}</p>
          </div>
        </Wrap>
      ) : (
        <h2 className="sr-only">Regions and towns</h2>
      )}
      <Explorer groups={groups} spots={spots} towns={townSpots()} where={where} tabs={legs.map((l) => ({ id: l.id, label: l.tab, href: `#${l.id}` }))}>
        {legs.flatMap((l, i) => [i === mid && i ? <StayStrip key="stay" town={stays} /> : null, <Leg key={l.id} l={l} />, ...(legs.length === 1 ? [<StayStrip key="stay" town={stays} />] : [])])}
      </Explorer>
    </div>
  );
}
