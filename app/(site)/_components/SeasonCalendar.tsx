import type { CrowdLevel, Seasons } from "../_lib/model";

const MON = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CROWD: Record<CrowdLevel, string> = { 1: "Quiet", 2: "Moderate", 3: "Busy", 4: "Busiest" };

/* Ported from the live town pages (scripts/towns/town.css), the one chart the owner said works.
   Each cell carries the month letter and a level word for screen readers; the legend names every level. */
const crowdCell: Record<CrowdLevel, string> = {
  1: "bg-neutral-100 text-neutral-600",
  2: "bg-azure-200 text-neutral-900",
  3: "bg-azure-300 text-neutral-900",
  4: "bg-navy text-paper",
};
const seasonCell = { 0: "bg-neutral-50 text-neutral-600 ring-1 ring-inset ring-neutral-150", 1: "bg-azure-200 text-neutral-900", 2: "bg-azure-600 text-paper" } as const;

function months(list: number[]): string {
  if (!list.length) return "";
  const sorted = [...list].sort((a, b) => a - b);
  const runs: number[][] = [];
  for (const m of sorted) {
    const run = runs[runs.length - 1];
    if (run && m === run[run.length - 1] + 1) run.push(m);
    else runs.push([m]);
  }
  if (runs.length > 1 && runs[0][0] === 1 && runs[runs.length - 1].at(-1) === 12) runs[0] = [...runs.pop()!, ...runs[0]];
  return runs.map((r) => (r.length === 1 ? MONTH[r[0] - 1] : `${MONTH[r[0] - 1]} to ${MONTH[r[r.length - 1] - 1]}`)).join(", ");
}

function Row({ name, note, label, children }: { name: string; note?: string; label: string; children: React.ReactNode }) {
  return (
    <div className={`grid grid-cols-1 items-center gap-2 py-4 lg:grid-cols-[minmax(0,13rem)_minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-6 border-t border-neutral-150 first:border-t-0`}>
      <p className="text-body font-semibold text-neutral-900">{name}</p>
      <div role="img" aria-label={label} className="flex gap-1">
        {children}
      </div>
      {note ? <p className="text-small text-neutral-600">{note}</p> : <span />}
    </div>
  );
}

/** One activity beside how busy the town is, month by month: for the activity's own page. */
export function ActivityCalendar({ seasons, name, best, good, note }: { seasons: Seasons; name: string; best: number[]; good: number[]; note?: string }) {
  const key = "mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-neutral-150 pt-4 text-small text-neutral-600";
  return (
    <div className="rounded-card p-4 ring-1 ring-neutral-150 md:p-6">
      <Row name={name} note={note} label={`${name}: best ${months(best)}${good.length ? `, also ${months(good)}` : ""}`}>
        {MON.map((m, i) => (
          <span key={i} className={`flex h-8 min-w-0 flex-1 items-center justify-center rounded-control text-small font-semibold ${seasonCell[best.includes(i + 1) ? 2 : good.includes(i + 1) ? 1 : 0]}`}>{m}</span>
        ))}
      </Row>
      <p className={key}>
        {([[2, "Best"], [1, "Good"], [0, "Off season"]] as const).map(([k, l]) => (
          <span key={k} className="inline-flex items-center gap-2"><span aria-hidden="true" className={`size-3 rounded-control ${seasonCell[k]}`} />{l}</span>
        ))}
      </p>
      <Row name="Visitors" note={seasons.crowdsNote} label="Visitors by month">
        {seasons.crowds.map((c, i) => (
          <span key={i} title={`${MONTH[i]}: ${CROWD[c].toLowerCase()}`} className={`flex h-8 min-w-0 flex-1 items-center justify-center rounded-control text-small font-semibold ${crowdCell[c]}`}>{MON[i]}</span>
        ))}
      </Row>
      <p className={key}>
        {([1, 2, 3, 4] as CrowdLevel[]).map((c) => (
          <span key={c} className="inline-flex items-center gap-2"><span aria-hidden="true" className={`size-3 rounded-control ${crowdCell[c]}`} />{CROWD[c]}</span>
        ))}
      </p>
    </div>
  );
}

export default function SeasonCalendar({ seasons, rows = true, level = 2 }: { seasons: Seasons; rows?: boolean; level?: 2 | 3 }) {
  const H = `h${level}` as "h2" | "h3";
  const max = Math.max(...seasons.crowds);
  const min = Math.min(...seasons.crowds);
  const busiest = seasons.crowds.flatMap((c, i) => (c === max ? [i + 1] : []));
  const quietest = seasons.crowds.flatMap((c, i) => (c === min ? [i + 1] : []));
  const card = "rounded-card p-4 ring-1 ring-neutral-150 md:p-6", key = "mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-neutral-150 pt-4 text-small text-neutral-600";
  return (
    <div className="flex flex-col gap-10">
      <section>
        <H className="mb-4 text-subheading">When it is busy</H>
        <div className={card}>
          <Row name="Visitors" note={seasons.crowdsNote} label={`Visitors by month. Busiest ${months(busiest)}, quietest ${months(quietest)}.`}>
            {seasons.crowds.map((c, i) => (
              <span key={i} title={`${MONTH[i]}: ${CROWD[c].toLowerCase()}`} className={`flex h-8 min-w-0 flex-1 items-center justify-center rounded-control text-small font-semibold tabular-nums ${crowdCell[c]}`}>
                {MON[i]}
              </span>
            ))}
          </Row>
          <p className={key}>
            {([1, 2, 3, 4] as CrowdLevel[]).map((c) => (
              <span key={c} className="inline-flex items-center gap-2">
                <span aria-hidden="true" className={`size-3 rounded-control ${crowdCell[c]}`} />
                {CROWD[c]}
              </span>
            ))}
          </p>
        </div>
      </section>
      {rows && seasons.rows.length ? (
        <section>
          <H className="mb-4 text-subheading">When each activity is at its best</H>
          <div className={card}>
            {seasons.rows.map((r) => (
              <Row key={r.name} name={r.name} note={r.note} label={`${r.name}: best ${months(r.best)}${r.shoulder.length ? `, also ${months(r.shoulder)}` : ""}`}>
                {MON.map((m, i) => {
                  const on = r.best.includes(i + 1) ? 2 : r.shoulder.includes(i + 1) ? 1 : 0;
                  return (
                    <span key={i} className={`flex h-8 min-w-0 flex-1 items-center justify-center rounded-control text-small font-semibold ${seasonCell[on]}`}>
                      {m}
                    </span>
                  );
                })}
              </Row>
            ))}
            <p className={key}>
              {([[2, "Best"], [1, "Good"], [0, "Off season"]] as const).map(([k, l]) => (
                <span key={k} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className={`size-3 rounded-control ${seasonCell[k]}`} />
                  {l}
                </span>
              ))}
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}
