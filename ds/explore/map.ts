/* The living map (D-45, D-50): a light, real web map in ArcTrips colours. OpenStreetMap vector tiles from
   OpenFreeMap and Mapzen terrain, drawn by MapLibre. Loaded only in the browser, when the map comes near the screen.
   It knows pins, dots and regions; what they mean belongs to the component that drives it. */
import type { FilterSpecification, GeoJSONSource, LayerSpecification, LngLatLike, Map as GLMap, Marker, Popup } from "maplibre-gl";

export type LL = [number, number];
export type Pin = { id: string; name: string; at: LL; icon: string; town?: boolean; quiet?: boolean; label?: string };
type Live = Pin & { el: HTMLButtonElement; mk: Marker; hot?: boolean };

const SEA = "#a9c9ec", SHORE = "#5394d3", LAND = "#ffffff", PARK = "#eaf2fb", TOWN = "#ebebeb", SAND = "#f4eddc", EDGE = "#babdc1", INK = "#0b3356", WATER = "#1a4f7e", QUIET = "#5f616c", NAVY = "#0b3356";
const TILES = "https://tiles.openfreemap.org/planet";
const RELIEF = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
export const REGION_AT: Record<string, LL> = { north: [-126.95, 50.33], "north-central": [-125.75, 49.95], central: [-124.42, 49.12], "west-coast": [-125.3, 49.4], south: [-124.0, 48.65] };
export const REGION_NAME: Record<string, string> = { north: "North", "north-central": "North Central", central: "Central", "west-coast": "West Coast", south: "South" };
/** The whole of Vancouver Island, as the map first shows it. */
export const ISLAND: LL[] = [[-128.45, 50.95], [-123.2, 48.25]];

type Expr = unknown;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function layers(font: string): LayerSpecification[] {
  const SB = [`${font} SemiBold`, font], RG = [`${font} Regular`, font];
  const L: Expr[] = [];
  const z = (...s: number[]) => ["interpolate", ["linear"], ["zoom"], ...s];
  const add = (id: string, type: string, sl: string | null, o: object) => L.push({ id, type, source: "omt", ...(sl ? { "source-layer": sl } : {}), ...o });
  const on = (k: string, a: Expr, b: Expr) => ["case", ["boolean", ["feature-state", k], false], a, b];
  L.push({ id: "bg", type: "background", paint: { "background-color": LAND } });
  add("park", "fill", "park", { paint: { "fill-color": PARK } });
  add("town", "fill", "landuse", { filter: ["match", ["get", "class"], ["residential", "commercial", "industrial", "retail"], true, false], paint: { "fill-color": TOWN } });
  add("sand", "fill", "landcover", { filter: ["==", ["get", "class"], "sand"], paint: { "fill-color": SAND } });
  L.push({ id: "reg", type: "fill", source: "reg", paint: { "fill-color": ["match", ["get", "r"], "west-coast", "#d4e4f6", "north", "#d4e4f6", "north-central", "#eaf2fb", "central", "#d4e4f6", "#eaf2fb"], "fill-opacity": z(8.4, on("on", 1, on("over", 1, 0.9)) as never, 9.8, 0) } });
  L.push({ id: "reg-l", type: "line", source: "reg", paint: { "line-color": "#7eafdf", "line-width": z(5, 1, 8, 2.4), "line-opacity": z(8.6, 1, 9.8, 0) } });
  L.push({ id: "reg-f", type: "fill", source: "reg", paint: { "fill-color": "#7eafdf", "fill-opacity": z(8.4, on("on", 0.85, 0) as never, 9.8, 0) } });
  L.push({ id: "reg-on", type: "line", source: "reg", paint: { "line-color": NAVY, "line-width": 2.5, "line-opacity": z(8.6, on("on", 1, 0) as never, 9.8, 0) } });
  L.push({ id: "relief", type: "hillshade", source: "dem", paint: { "hillshade-exaggeration": z(5, 0.36, 9.5, 0.32, 11, 0.2, 12.4, 0), "hillshade-shadow-color": "#7b8794", "hillshade-highlight-color": "#ffffff", "hillshade-accent-color": "#babdc1" } });
  add("sea", "fill", "water", { filter: ["!=", ["get", "brunnel"], "tunnel"], paint: { "fill-color": ["interpolate", ["linear"], ["zoom"], 8.2, "#d4e4f6", 9.6, SEA] } });
  add("shore", "line", "water", { minzoom: 8, filter: ["!=", ["get", "class"], "lake"], paint: { "line-color": SHORE, "line-width": z(8, 0.6, 12, 1.2), "line-opacity": 0.75 } });
  add("stream", "line", "waterway", { minzoom: 9, paint: { "line-color": SEA, "line-width": z(9, 0.6, 14, 2.4) } });
  const cls = (...c: string[]) => ["match", ["get", "class"], c, true, false];
  const w = (a: number, b: number, c: number) => ["interpolate", ["exponential", 1.4], ["zoom"], 6, a, 11, b, 15, c];
  const round = { "line-cap": "round", "line-join": "round" };
  add("trail", "line", "transportation", { minzoom: 12, filter: ["==", ["get", "class"], "path"], paint: { "line-color": QUIET, "line-opacity": 0.7, "line-width": 1.3, "line-dasharray": [2, 2] } });
  add("lane-c", "line", "transportation", { minzoom: 13, filter: cls("minor", "busway"), layout: round, paint: { "line-color": "#d1d3d5", "line-width": w(0, 1.6, 6.4) } });
  add("lane", "line", "transportation", { minzoom: 12, filter: cls("minor", "busway"), layout: round, paint: { "line-color": "#ffffff", "line-width": w(0, 1, 5) } });
  for (const [n, f, a] of [["mid", cls("secondary", "tertiary"), 0.7], ["big", cls("motorway", "trunk", "primary"), 1]] as [string, Expr, number][]) {
    add(`${n}-c`, "line", "transportation", { minzoom: n === "mid" ? 8 : 5, filter: f, layout: round, paint: { "line-color": EDGE, "line-width": w(1.3 * a, 4.4 * a, 11 * a) } });
    add(n, "line", "transportation", { minzoom: n === "mid" ? 8 : 5, filter: f, layout: round, paint: { "line-color": "#ffffff", "line-width": w(0.6 * a, 2.8 * a, 8.4 * a) } });
  }
  add("ferry", "line", "transportation", { filter: ["==", ["get", "class"], "ferry"], paint: { "line-color": WATER, "line-opacity": 0.45, "line-width": 1.2, "line-dasharray": [4, 4] } });
  L.push({ id: "dots", type: "circle", source: "dots", minzoom: 9.4, paint: { "circle-radius": 4.5, "circle-color": "#7eafdf", "circle-stroke-color": "#fff", "circle-stroke-width": 1.5 } });
  const halo = { "text-halo-color": "rgba(255,255,255,.9)", "text-halo-width": 1.5 };
  const name = ["coalesce", ["get", "name:en"], ["get", "name"]];
  const label = (id: string, sl: string, o: { minzoom?: number; maxzoom?: number; filter?: Expr }, layout: object, color = QUIET, h: object = halo) => add(id, "symbol", sl, { ...o, layout: { "text-field": name, "text-font": RG, "text-size": 13, "text-max-width": 7, ...layout }, paint: { "text-color": color, ...h } });
  label("n-street", "transportation_name", { minzoom: 13.4 }, { "symbol-placement": "line" });
  label("n-peak", "mountain_peak", { minzoom: 10.4, filter: ["has", "name"] }, {});
  label("n-water", "water_name", {}, { "text-size": ["match", ["get", "class"], ["ocean", "sea"], 16, 13] }, WATER, { "text-halo-color": "rgba(169,201,236,.9)", "text-halo-width": 1 });
  add("n-road", "symbol", "transportation_name", { minzoom: 8, filter: ["all", ["has", "ref"], ["<=", ["length", ["get", "ref"]], 3]], layout: { "symbol-placement": "line", "symbol-spacing": 420, "icon-image": "shield", "icon-text-fit": "both", "icon-text-fit-padding": [2, 5, 2, 5], "icon-rotation-alignment": "viewport", "text-rotation-alignment": "viewport", "text-field": ["get", "ref"], "text-font": SB, "text-size": 11.5 }, paint: { "text-color": "#fff" } });
  label("n-isle", "place", { minzoom: 10, filter: ["==", ["get", "class"], "island"] }, {});
  label("n-place", "place", { filter: ["any", cls("city", "town"), ["all", ["==", ["get", "class"], "village"], [">=", ["zoom"], 8]], ["all", cls("hamlet", "suburb", "locality"), [">=", ["zoom"], 11]]] }, { "text-font": ["match", ["get", "class"], ["city", "town", "village"], ["literal", SB], ["literal", RG]], "text-size": ["interpolate", ["linear"], ["zoom"], 5, ["match", ["get", "class"], "city", 14, "town", 12.5, 12], 12, ["match", ["get", "class"], ["city", "town"], 17, "village", 15, 13]], "text-max-width": 8, "text-anchor": "top", "text-offset": [0, 0.5], "symbol-sort-key": ["match", ["get", "class"], "city", 0, "town", 1, 2] }, INK);
  L.push({ id: "n-reg", type: "symbol", source: "regn", maxzoom: 7.6, layout: { "text-field": ["get", "n"], "text-font": SB, "text-size": z(5.4, 12, 7.2, 17), "text-max-width": 6, "text-allow-overlap": true }, paint: { "text-color": NAVY, "text-halo-color": "rgba(255,255,255,.9)", "text-halo-width": 2 } });
  return L as LayerSpecification[];
}

const points = <T,>(list: T[], at: (t: T) => LL, props: (t: T) => object) => ({ type: "FeatureCollection" as const, features: list.map((t) => ({ type: "Feature" as const, properties: props(t), geometry: { type: "Point" as const, coordinates: at(t) } })) });

export type LiveMap = Awaited<ReturnType<typeof createMap>>;

/** Draws the map in `box`. Rejects when the browser cannot draw it or the tiles cannot be reached. */
export async function createMap(box: HTMLElement, o: { font: string; start: LL[]; regions: boolean; onPin: (id: string) => void; onMove: () => void; onRegion: (r: string) => void }) {
  const gl = (await import("maplibre-gl")).default;
  const [tj, reg] = await Promise.all([
    fetch(TILES).then((r) => (r.ok ? r.json() : Promise.reject(new Error("no tiles")))),
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/map/regions.json`).then((r) => r.json()),
    document.fonts.load(`400 24px ${o.font}`).catch(() => {}),
    document.fonts.load(`600 24px ${o.font}`).catch(() => {}),
  ]);
  const none = { type: "FeatureCollection" as const, features: [] };
  const ids: Record<string, number> = Object.fromEntries(reg.features.map((f: { id: number; properties: { r: string } }) => [f.properties.r, f.id]));
  const bounds = (L: LL[]) => L.reduce((b, p) => b.extend(p as LngLatLike), new gl.LngLatBounds());
  const small = () => box.clientHeight < 360;
  const pad = () => (small() ? { top: 56, bottom: 74, left: 40, right: 56 } : { top: 84, bottom: 76, left: 64, right: 76 });
  const map: GLMap = new gl.Map({
    container: box,
    attributionControl: false,
    cooperativeGestures: true,
    locale: { "CooperativeGesturesHandler.WindowsHelpText": "Hold Ctrl and scroll to zoom", "CooperativeGesturesHandler.MacHelpText": "Hold ⌘ and scroll to zoom", "CooperativeGesturesHandler.MobileHelpText": "Use two fingers to move the map" },
    dragRotate: false,
    pitchWithRotate: false,
    maxZoom: 16,
    minZoom: 3.6,
    maxBounds: [[-141, 46.5], [-112, 61]],
    bounds: bounds(o.start),
    fitBoundsOptions: { padding: pad(), maxZoom: 12.6 },
    fadeDuration: calm() ? 0 : 200,
    style: {
      version: 8,
      sources: {
        omt: { type: "vector", tiles: tj.tiles, minzoom: tj.minzoom ?? 0, maxzoom: tj.maxzoom ?? 14 },
        dem: { type: "raster-dem", tiles: [RELIEF], encoding: "terrarium", tileSize: 256, minzoom: 4, maxzoom: 10 },
        reg: { type: "geojson", data: o.regions ? reg : none },
        regn: { type: "geojson", data: o.regions ? points(Object.keys(REGION_AT), (r) => REGION_AT[r], (r) => ({ n: REGION_NAME[r] })) : none },
        dots: { type: "geojson", data: none },
      },
      layers: layers(o.font),
    },
  });
  map.touchZoomRotate.disableRotation();
  const c = document.createElement("canvas");
  c.width = c.height = 24;
  const g = c.getContext("2d")!;
  g.fillStyle = "#474b53";
  g.beginPath();
  g.roundRect(0, 0, 24, 24, 6);
  g.fill();
  map.on("styleimagemissing", (e) => {
    if (e.id === "shield" && !map.hasImage("shield")) map.addImage("shield", g.getImageData(0, 0, 24, 24), { pixelRatio: 2, content: [4, 4, 20, 20], stretchX: [[8, 16]], stretchY: [[8, 16]] });
  });
  /* A missing relief or edge tile is not an error worth showing. */
  map.on("error", () => {});
  await new Promise<void>((ok, no) => {
    const late = window.setTimeout(() => no(new Error("map timed out")), 20000);
    map.once("load", () => (window.clearTimeout(late), ok()));
  });

  let pins: Live[] = [], region = "", over = 0, pop: Popup | null = null, first = true;
  const user = (e: { originalEvent?: unknown }) => e.originalEvent && o.onMove();
  map.on("dragstart", user);
  map.on("zoomstart", user);

  const names = map.getFilter("n-place") as FilterSpecification;
  /* On a phone the pins cover the region names; the list below says them. */
  if (box.clientWidth < 480) map.setLayoutProperty("n-reg", "visibility", "none");
  /* Pins give way to each other: a crowded one shrinks to a dot, a label hides rather than overlap. */
  let shown = "";
  const crowd = (still = true) => {
    const used: { x: number; y: number; r: number[] | null }[] = [], W = box.clientWidth, H = box.clientHeight;
    for (const p of pins) {
      const { x, y } = map.project(p.at), out = x < -20 || x > W + 20 || y < -10 || y > H + 44;
      p.el.style.visibility = out ? "hidden" : "";
      if (out) continue;
      const name = p.label ?? p.name, w = Math.min(name.length, 18) * 7.6 + 10, lines = name.length > 18 ? 2 : 1, room = map.getZoom() > 10.5 ? 24 : 31;
      const near = !p.hot && (p.quiet || (p.town && !o.regions && map.getZoom() < 6.4) || used.some((u) => Math.hypot(u.x - x, u.y - y) < room));
      p.el.classList.toggle("min", !!near);
      const r = [x - w / 2, y + 4, x + w / 2, y + 8 + lines * 17];
      const hide = !p.hot && (near || r[0] < 0 || r[2] > W || used.some((u) => (u.r && r[0] < u.r[2] && r[2] > u.r[0] && r[1] < u.r[3] && r[3] > u.r[1]) || (r[0] < u.x + 17 && r[2] > u.x - 17 && r[1] < u.y + 2 && r[3] > u.y - 38)));
      p.el.classList.toggle("nl", !!hide);
      if (!near) used.push({ x, y, r: hide ? null : r });
    }
    if (!still) return;
    /* The map's own label steps aside where a pin says the name, and stays where the pin is only a dot. */
    const said = pins.filter((p) => !p.el.classList.contains("nl")).flatMap((p) => (p.name === "Comox Valley" ? [p.name, "Courtenay"] : /^(Victoria|Saanich)/.test(p.name) ? ["Victoria", "Saanich", "Oak Bay"] : [p.label ?? p.name, p.name.split(" ")[0]])), key = said.join("|");
    if (key === shown) return;
    shown = key;
    map.setFilter("n-place", ["all", names, ["!", ["in", ["coalesce", ["get", "name:en"], ["get", "name"]], ["literal", said]]]] as unknown as FilterSpecification);
  };
  map.on("move", () => crowd(false));
  map.on("moveend", () => crowd());

  const state = (id: number, k: string, v: boolean) => id && map.setFeatureState({ source: "reg", id }, { [k]: v });
  const wide = () => o.regions && map.getZoom() < 8.8;
  map.on("mousemove", "reg", (e) => {
    const id = wide() ? Number(e.features?.[0]?.id ?? 0) : 0;
    if (id === over) return;
    state(over, "over", false);
    over = id;
    state(over, "over", true);
    map.getCanvas().style.cursor = id ? "pointer" : "";
  });
  map.on("mouseleave", "reg", () => {
    state(over, "over", false);
    over = 0;
    map.getCanvas().style.cursor = "";
  });
  map.on("click", (e) => {
    const { x, y } = e.point;
    const d = map.queryRenderedFeatures([[x - 8, y - 8], [x + 8, y + 8]], { layers: ["dots"] })[0];
    if (d) return o.onPin(String(d.properties.id));
    if (!wide()) return;
    const r = map.queryRenderedFeatures(e.point, { layers: ["reg"] })[0];
    if (r) o.onRegion(String(r.properties.r));
  });
  const ro = new ResizeObserver(() => map.resize());
  ro.observe(box);

  return {
    /** Puts these pins on the map; the rest of the page's places are small dots. */
    show(list: Pin[], dots: { id: string; at: LL }[] = [], r = "") {
      region = r;
      for (const [k, id] of Object.entries(ids)) if (o.regions) state(id, "on", k === region);
      const old = new Map(pins.map((p) => [p.id, p]));
      pins = list.map((p) => {
        const q = old.get(p.id);
        old.delete(p.id);
        const el = q?.el ?? document.createElement("button");
        if (!q) {
          el.type = "button";
          el.innerHTML = "<i></i><span></span>";
          el.onclick = (v) => (v.stopPropagation(), o.onPin(p.id));
        }
        const mk = q?.mk ?? new gl.Marker({ element: el, anchor: "bottom" }).setLngLat(p.at).addTo(map);
        el.classList.add("lm-pin");
        el.classList.toggle("town", !!p.town);
        el.classList.toggle("quiet", !!p.quiet);
        el.classList.remove("hot");
        el.firstElementChild!.innerHTML = p.icon;
        el.lastElementChild!.textContent = p.label ?? p.name;
        el.setAttribute("aria-label", p.name);
        return { ...p, el, mk };
      });
      old.forEach((p) => p.mk.remove());
      (map.getSource("dots") as GeoJSONSource).setData(points(dots, (d) => d.at, (d) => ({ id: d.id })));
      crowd();
    },
    hot(id: string) {
      for (const p of pins) p.el.classList.toggle("hot", (p.hot = p.id === id));
      pins.sort((a, b) => Number(!!b.hot) - Number(!!a.hot));
      crowd();
    },
    fit(at: LL[], max = 12.6, padding?: number | { top: number; bottom: number; left: number; right: number }) {
      if (!at.length) return;
      map.resize();
      map.fitBounds(bounds(at), { padding: padding ?? pad(), maxZoom: max, duration: first || calm() ? 0 : 1300 });
      first = false;
    },
    popup(at?: LL, node?: HTMLElement, settle = false) {
      pop?.remove();
      pop = null;
      if (!at || !node) return;
      pop = new gl.Popup({ offset: 44, maxWidth: "272px", closeButton: true, focusAfterOpen: false }).setLngLat(at).setDOMContent(node).addTo(map);
      if (settle) return;
      const q = map.project(at), W = box.clientWidth, tall = node.querySelector("img")?.offsetHeight ? 300 : 175, dy = Math.min(0, q.y - tall), dx = q.x < 150 ? q.x - 150 : q.x > W - 150 ? q.x - W + 150 : 0;
      if (dx || dy) map.panBy([dx, dy], { duration: calm() ? 0 : 300 });
    },
    zoom(d: number) {
      o.onMove();
      map.zoomTo(map.getZoom() + d, { duration: calm() ? 0 : 300 });
    },
    free: (v: boolean) => map.cooperativeGestures[v ? "disable" : "enable"](),
    destroy() {
      ro.disconnect();
      map.remove();
    },
  };
}
