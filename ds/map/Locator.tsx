import { ISLAND_PATH, ISLAND_TRANSFORM, placeByName, projectLatLon } from "./island";

/** Where one place sits on the island: the Discover Vancouver Island coastline and one pin. For town and guide pages. */
export function Locator({ place, at, caption }: { place: string; at?: { lat: number; lon: number }; caption?: string }) {
  const known = placeByName(place);
  const p = at ? projectLatLon(at.lat, at.lon) : known ? { x: known.x, y: known.y } : null;
  if (!p) return null;
  return (
    <figure className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-card bg-azure-100">
        <svg viewBox="-40 -60 1550 1220" role="img" aria-label={`Vancouver Island, with ${place} marked`} className="block h-auto w-full">
          <path transform={ISLAND_TRANSFORM} d={ISLAND_PATH} style={{ fill: "var(--color-paper)", stroke: "var(--color-azure-300)" }} strokeWidth="4" strokeLinejoin="round" />
          <circle cx={p.x} cy={p.y} r="64" style={{ fill: "var(--color-azure-600)" }} opacity=".16" />
          <circle cx={p.x} cy={p.y} r="22" style={{ fill: "var(--color-azure-700)", stroke: "var(--color-paper)" }} strokeWidth="8" />
        </svg>
      </div>
      <figcaption className="text-body text-neutral-700">{caption ?? place}</figcaption>
    </figure>
  );
}
