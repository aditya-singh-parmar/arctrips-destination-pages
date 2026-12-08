/*
 * The island map's behaviour, ported from Discover Vancouver Island (Website-Builder feat/dvi-closeout,
 * survey/sections/islandmap.ts). Same rules:
 *   - drag to pan with a mouse; two fingers pan and pinch on touch, one finger scrolls the page.
 *   - the wheel zooms only with Ctrl or Cmd, so scrolling the page never zooms the map.
 *   - buttons, keys (arrows, plus, minus, zero) and a double click zoom too.
 *   - region chips and the search box filter the pins and the list together.
 *   - a pin opens a card with a link; the chosen place is kept in the URL hash.
 *   - pins that crowd become a numbered cluster; labels that collide hide.
 *   - motion honours prefers-reduced-motion.
 * It works on the markup IslandMap renders and returns a cleanup for React.
 */
export type ImapPlace = { k: string; n: string; r: string; rn: string; x: number; y: number; h: string };
type View = { x: number; y: number; w: number; h: number };
type Pin = SVGGElement & { __lw?: number };

const NS = "http://www.w3.org/2000/svg";
/* The island's own extent (coast bounds x 5..1464, y -3..1115). */
const ISLAND = { x: 5, y: -3, w: 1459, h: 1118 };

export function mountIslandMap(root: HTMLElement, data: ImapPlace[]): () => void {
  const svg = root.querySelector<SVGSVGElement>(".imap__svg")!;
  const stage = root.querySelector<HTMLElement>(".imap__stage")!;
  const card = root.querySelector<HTMLElement>(".imap__card")!;
  const hint = root.querySelector<HTMLElement>(".imap__hint")!;
  const clusG = root.querySelector<SVGGElement>(".imap__clusters")!;
  const inp = root.querySelector<HTMLInputElement>(".imap__find input")!;
  const byKey: Record<string, ImapPlace> = {};
  data.forEach((p) => (byKey[p.k] = p));
  const pins = Array.from(root.querySelectorAll<Pin>(".imap-pin"));
  const pinByKey: Record<string, Pin> = {};
  pins.forEach((g) => (pinByKey[g.dataset.key!] = g));
  const lis = Array.from(root.querySelectorAll<HTMLLIElement>(".imap__list li"));
  const grps = Array.from(root.querySelectorAll<HTMLElement>(".imap__grp"));
  const chips = Array.from(root.querySelectorAll<HTMLButtonElement>(".imap__chip"));
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const off: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement | SVGElement | Window, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions) => {
    el.addEventListener(type, fn as EventListener, opts);
    off.push(() => el.removeEventListener(type, fn as EventListener, opts));
  };

  root.classList.add("is-live");
  let vb: View = { x: 0, y: 0, w: 1950, h: 1140 };
  let region = "all";
  let query = "";
  let sel: Pin | null = null;
  let cdots: { x: number; y: number }[] = [];

  const size = () => {
    const r = stage.getBoundingClientRect();
    return { w: Math.max(r.width, 200), h: Math.max(r.height, 200) };
  };
  const fit = (b: View, pad = 0.08): View => {
    const s = size();
    const ar = s.w / s.h;
    let w = b.w * (1 + pad * 2);
    let h = b.h * (1 + pad * 2);
    if (w / h < ar) w = h * ar;
    else h = w / ar;
    return { x: b.x + b.w / 2 - w / 2, y: b.y + b.h / 2 - h / 2, w, h };
  };
  const bounds = (list: { x: number; y: number }[]): View => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach((p) => {
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
    });
    const w = Math.max(x1 - x0, 160), h = Math.max(y1 - y0, 120);
    return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
  };
  const home = () => fit(ISLAND, 0.04);
  const clampView = (v: View): View => {
    const minW = 170, maxW = home().w * 1.15, ar = v.w / v.h;
    if (v.w < minW) { v.w = minW; v.h = minW / ar; }
    if (v.w > maxW) { v.w = maxW; v.h = maxW / ar; }
    v.x = Math.max(-300 - v.w * 0.1, Math.min(v.x, 2250 - v.w * 0.9));
    v.y = Math.max(-200 - v.h * 0.1, Math.min(v.y, 1340 - v.h * 0.9));
    return v;
  };
  const apply = (v: View) => {
    vb = clampView(v);
    svg.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    svg.style.setProperty("--k", (vb.w / size().w).toFixed(4));
    declutter();
  };
  let raf = 0;
  const goto = (target: View) => {
    const t = clampView({ ...target });
    if (reduce) return apply(t);
    cancelAnimationFrame(raf);
    const f = { ...vb }, t0 = performance.now(), D = 260;
    const step = (n: number) => {
      let e = Math.min(1, (n - t0) / D);
      e = 1 - Math.pow(1 - e, 3);
      apply({ x: f.x + (t.x - f.x) * e, y: f.y + (t.y - f.y) * e, w: f.w + (t.w - f.w) * e, h: f.h + (t.h - f.h) * e });
      if (e < 1) raf = requestAnimationFrame(step);
    };
    step(t0);
  };
  const zoomAt = (px: number, py: number, f: number) => {
    const s = size(), ar = vb.w / vb.h, nw = vb.w / f, nh = nw / ar;
    const ux = vb.x + (px / s.w) * vb.w, uy = vb.y + (py / s.h) * vb.h;
    goto({ x: ux - (px / s.w) * nw, y: uy - (py / s.h) * nh, w: nw, h: nh });
  };
  const zoomCentre = (f: number) => {
    const s = size();
    zoomAt(s.w / 2, s.h / 2, f);
  };
  const xy = (g: Pin) => ({ x: +g.dataset.x!, y: +g.dataset.y! });
  const rank = (g: Pin) => (g === sel ? 0 : g.classList.contains("is-hot") ? 1 : +g.dataset.tier! + 1);
  const isOwn = (g: Pin) => g === sel || g.classList.contains("is-hot");

  function cluster(k: number) {
    const R = size().w < 520 ? 38 : 30;
    const cl: { cx: number; cy: number; m: Pin[] }[] = [];
    cdots = [];
    pins.forEach((g) => g.classList.remove("is-clustered"));
    clusG.textContent = "";
    [...pins].sort((a, b) => rank(a) - rank(b)).forEach((g) => {
      if (g.classList.contains("is-off") || isOwn(g)) return;
      const { x, y } = xy(g);
      if (x < vb.x - 60 * k || x > vb.x + vb.w + 60 * k || y < vb.y - 60 * k || y > vb.y + vb.h + 60 * k) return;
      const px = (x - vb.x) / k, py = (y - vb.y) / k;
      const hit = cl.find((c) => Math.hypot(c.cx - px, c.cy - py) < R);
      if (hit) {
        hit.m.push(g);
        hit.cx = (hit.cx * (hit.m.length - 1) + px) / hit.m.length;
        hit.cy = (hit.cy * (hit.m.length - 1) + py) / hit.m.length;
      } else cl.push({ cx: px, cy: py, m: [g] });
    });
    cl.forEach((c) => {
      if (c.m.length < 2) return;
      c.m.forEach((g) => g.classList.add("is-clustered"));
      const cx = vb.x + c.cx * k, cy = vb.y + c.cy * k;
      cdots.push({ x: cx, y: cy });
      const el = document.createElementNS(NS, "g");
      el.setAttribute("class", "imap-cl");
      el.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", `${c.m.length} places, zoom in`);
      el.innerHTML = `<g class="imap-cl__s"><circle class="imap-cl__hit" r="24"/><circle class="imap-cl__halo" r="19"/><circle class="imap-cl__dot" r="15"/><text class="imap-cl__n" y="5" text-anchor="middle">${c.m.length}</text></g>`;
      const go = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        goto(fit(bounds(c.m.map((g) => byKey[g.dataset.key!])), 0.4));
      };
      el.addEventListener("click", go);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") go(e);
      });
      clusG.appendChild(el);
    });
  }

  function labelW(g: Pin) {
    if (g.__lw) return g.__lw;
    let w = 0;
    try {
      w = g.querySelector<SVGTextElement>(".imap-pin__label")!.getComputedTextLength();
    } catch {}
    if (!w) return g.dataset.name!.length * 7.6 + 4;
    g.__lw = w + 4;
    return g.__lw;
  }

  function declutter() {
    const k = vb.w / size().w;
    type Box = { g: Pin | null; x0: number; x1: number; y0: number; y1: number };
    const boxes: Box[] = [], dots: Box[] = [], live: Pin[] = [];
    cluster(k);
    [...pins].sort((a, b) => rank(a) - rank(b)).forEach((g) => {
      g.classList.remove("is-quiet", "is-far");
      if (g.classList.contains("is-off") || g.classList.contains("is-clustered")) return;
      const { x, y } = xy(g);
      if (g.dataset.tier === "2" && vb.w > home().w * 0.62 && !isOwn(g)) {
        g.classList.add("is-quiet", "is-far");
        return;
      }
      const inView = x > vb.x - 40 * k && x < vb.x + vb.w + 40 * k && y > vb.y - 30 * k && y < vb.y + vb.h + 30 * k;
      if (!inView) {
        g.classList.add("is-quiet");
        return;
      }
      live.push(g);
      dots.push({ g, x0: x - 9 * k, x1: x + 9 * k, y0: y - 9 * k, y1: y + 9 * k });
    });
    cdots.forEach((c) => dots.push({ g: null, x0: c.x - 19 * k, x1: c.x + 19 * k, y0: c.y - 19 * k, y1: c.y + 19 * k }));
    const crosses = (b: Box, o: Box) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0;
    live.forEach((g) => {
      const { x, y } = xy(g);
      const b: Box = { g, x0: x + 10 * k, x1: x + (12 + labelW(g) + 3) * k, y0: y - 8 * k, y1: y + 8 * k };
      const hit = !isOwn(g) && (boxes.some((o) => crosses(b, o)) || dots.some((o) => o.g !== g && crosses(b, o)));
      if (hit) g.classList.add("is-quiet");
      else boxes.push(b);
    });
  }

  const matches = (p: ImapPlace) => {
    const q = query.trim().toLowerCase();
    return (region === "all" || p.r === region) && (!q || p.n.toLowerCase().includes(q));
  };
  function filter() {
    const shown = data.filter(matches);
    data.forEach((p) => pinByKey[p.k]?.classList.toggle("is-off", !matches(p)));
    lis.forEach((li) => (li.hidden = !matches(byKey[li.dataset.key!])));
    grps.forEach((g) => (g.hidden = !Array.from(g.querySelectorAll("li")).some((li) => !li.hidden)));
    const none = root.querySelector<HTMLElement>(".imap__none");
    if (none) none.hidden = shown.length > 0;
    chips.forEach((c) => {
      const isOn = c.dataset.region === region;
      c.classList.toggle("is-on", isOn);
      c.setAttribute("aria-pressed", String(isOn));
    });
    return shown;
  }
  function setRegion(r: string, move = true) {
    region = r;
    const shown = filter();
    if (move) {
      if (r === "all" && !query) goto(home());
      else if (shown.length) goto(fit(bounds(shown), shown.length === 1 ? 0.5 : 0.22));
    }
    declutter();
  }
  function show(p: ImapPlace, pan = true) {
    sel = pinByKey[p.k];
    pins.forEach((g) => g.classList.toggle("is-sel", g === sel));
    lis.forEach((li) => li.firstElementChild?.classList.toggle("is-sel", li.dataset.key === p.k));
    card.hidden = false;
    card.querySelector(".imap__reg")!.textContent = p.rn;
    card.querySelector(".imap__name")!.textContent = p.n;
    const go = card.querySelector<HTMLAnchorElement>(".imap__go")!;
    go.hidden = !p.h;
    if (p.h) go.setAttribute("href", p.h);
    try {
      history.replaceState(null, "", `#place=${p.k}`);
    } catch {}
    if (pan) {
      const s = size(), w = Math.min(vb.w, Math.max(480, vb.w * 0.6)), h = (w * s.h) / s.w;
      goto(s.w > 700 ? { x: p.x - w * 0.68, y: p.y - h / 2, w, h } : { x: p.x - w / 2, y: p.y - h * 0.28, w, h });
    }
    declutter();
  }
  function closeCard() {
    card.hidden = true;
    sel = null;
    pins.forEach((g) => g.classList.remove("is-sel"));
    lis.forEach((li) => li.firstElementChild?.classList.remove("is-sel"));
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {}
    declutter();
  }

  /* pins */
  pins.forEach((g) => on(g, "click", (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    show(byKey[g.dataset.key!]);
  }));
  /* the list: hover and focus light the pin */
  lis.forEach((li) => {
    const g = pinByKey[li.dataset.key!], x = li.firstElementChild as HTMLElement | null;
    if (!g || !x) return;
    const hot = () => { g.classList.add("is-hot"); declutter(); };
    const cold = () => { g.classList.remove("is-hot"); declutter(); };
    on(x, "mouseenter", hot); on(x, "mouseleave", cold); on(x, "focus", hot); on(x, "blur", cold);
  });
  /* chips, search, controls */
  chips.forEach((c) => on(c, "click", () => setRegion(c.dataset.region!)));
  on(inp, "input", () => {
    query = inp.value;
    const shown = filter();
    if (shown.length && query) goto(fit(bounds(shown), shown.length === 1 ? 0.5 : 0.22));
    else if (!query) setRegion(region);
    declutter();
  });
  on(inp, "keydown", (e: KeyboardEvent) => {
    if (e.key !== "Enter") return;
    const s = filter();
    if (s.length) {
      e.preventDefault();
      show(s[0]);
    }
  });
  on(root.querySelector<HTMLElement>(".imap__ctl")!, "click", (e: MouseEvent) => {
    const b = (e.target as Element).closest("button");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "in") zoomCentre(1.6);
    else if (act === "out") zoomCentre(1 / 1.6);
    else { query = ""; inp.value = ""; setRegion("all"); }
    e.stopPropagation();
  });
  on(card.querySelector<HTMLElement>(".imap__x")!, "click", closeCard);

  /* pointer: drag to pan with a mouse */
  let drag: { x: number; y: number; v: View } | null = null;
  const skip = (t: EventTarget | null) => (t as Element).closest(".imap__ctl,.imap__card,.imap-pin,.imap-cl");
  on(stage, "pointerdown", (e: PointerEvent) => {
    if (e.pointerType === "touch" || e.button !== 0 || skip(e.target)) return;
    drag = { x: e.clientX, y: e.clientY, v: { ...vb } };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("is-drag");
  });
  on(stage, "pointermove", (e: PointerEvent) => {
    if (!drag) return;
    const s = size();
    apply({ x: drag.v.x - (e.clientX - drag.x) * (vb.w / s.w), y: drag.v.y - (e.clientY - drag.y) * (vb.h / s.h), w: vb.w, h: vb.h });
  });
  const up = () => { drag = null; stage.classList.remove("is-drag"); };
  on(stage, "pointerup", up);
  on(stage, "pointercancel", up);
  on(stage, "dblclick", (e: MouseEvent) => {
    if (skip(e.target)) return;
    const r = stage.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, 2);
  });
  let hintT = 0;
  on(stage, "wheel", (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(Math.max(-0.9, Math.min(0.9, -e.deltaY * 0.004))));
    } else {
      hint.classList.add("is-on");
      clearTimeout(hintT);
      hintT = window.setTimeout(() => hint.classList.remove("is-on"), 1400);
    }
  }, { passive: false });
  /* touch: two fingers pan and pinch, one finger is left to the page */
  let tp: { d: number; cx: number; cy: number; v: View } | null = null;
  const tdist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  on(stage, "touchstart", (e: TouchEvent) => {
    if (e.touches.length !== 2) return;
    const r = stage.getBoundingClientRect();
    tp = { d: tdist(e.touches), cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top, v: { ...vb } };
  }, { passive: true });
  on(stage, "touchmove", (e: TouchEvent) => {
    if (e.touches.length !== 2 || !tp) return;
    e.preventDefault();
    const r = stage.getBoundingClientRect(), s = size();
    const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, cy = (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top;
    const f = tdist(e.touches) / tp.d, ar = tp.v.w / tp.v.h, nw = tp.v.w / f, nh = nw / ar;
    const ux = tp.v.x + (tp.cx / s.w) * tp.v.w, uy = tp.v.y + (tp.cy / s.h) * tp.v.h;
    apply({ x: ux - (cx / s.w) * nw, y: uy - (cy / s.h) * nh, w: nw, h: nh });
  }, { passive: false });
  on(stage, "touchend", (e: TouchEvent) => {
    if (e.touches.length < 2) tp = null;
  }, { passive: true });
  /* keyboard */
  on(stage, "keydown", (e: KeyboardEvent) => {
    const st = vb.w * 0.12;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] };
    if (moves[e.key]) {
      e.preventDefault();
      goto({ x: vb.x + moves[e.key][0], y: vb.y + moves[e.key][1], w: vb.w, h: vb.h });
    } else if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomCentre(1.6); }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomCentre(1 / 1.6); }
    else if (e.key === "0") { e.preventDefault(); setRegion("all"); }
    else if (e.key === "Escape" && !card.hidden) closeCard();
  });
  const ro = new ResizeObserver(() => apply(vb));
  ro.observe(stage);

  /* start */
  apply(home());
  const fromHash = () => {
    const m = location.hash.match(/place=([a-z0-9-]+)/);
    if (!m || !byKey[m[1]]) return;
    region = "all";
    query = "";
    inp.value = "";
    filter();
    show(byKey[m[1]]);
  };
  fromHash();
  on(window, "hashchange", fromHash);

  return () => {
    off.forEach((f) => f());
    ro.disconnect();
    cancelAnimationFrame(raf);
    clearTimeout(hintT);
    clusG.textContent = "";
    root.classList.remove("is-live");
  };
}
