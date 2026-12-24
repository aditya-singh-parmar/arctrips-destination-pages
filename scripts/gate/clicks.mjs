/* The controls a reader uses, pressed for real: the pace switch, the itinerary filters, the months, the photo view, the map's regions.
   usage: QA_BASE=http://127.0.0.1:3000 node scripts/gate/clicks.mjs */
import { chromium } from "@playwright/test";
const BASE = process.env.QA_BASE ?? "http://127.0.0.1:3000", I = "/travel-guides/canada/bc/itineraries", bad = [];
const b = await chromium.launch(), xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const trips = [...xml.matchAll(/<loc>([^<]+)</g)].map((m) => new URL(m[1]).pathname).filter((u) => u.startsWith(`${I}/`));
const say = (ok, what) => { if (!ok) bad.push(what); };
for (const width of [1440, 375]) {
  const c = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" }), p = await c.newPage();
  p.on("pageerror", (e) => bad.push(`${p.url()}: ${e.message}`));
  for (const u of trips) {
    await p.goto(BASE + u, { waitUntil: "load" });
    const text = () => p.evaluate(() => [...document.querySelectorAll("section[aria-labelledby^=day-]")].map((x) => x.innerText).join("\n"));
    const slow = await text();
    await p.getByText("Fast-paced", { exact: true }).first().click();
    await p.waitForTimeout(80);
    const fast = await text();
    say(fast !== slow && fast.length > 100, `${u} at ${width}: the fast plan is the relaxed one`);
    const count = (t) => (t.match(/\nAllow /g) ?? []).length;
    say(count(fast) >= count(slow), `${u} at ${width}: the fast plan has fewer stops (${count(fast)}) than the relaxed (${count(slow)})`);
  }
  await p.goto(BASE + I, { waitUntil: "load" });
  const cards = () => p.locator("main ul h3 a").count(), all = await cards();
  say(all === trips.length, `${width}: ${all} cards for ${trips.length} trips`);
  for (const n of ["Destination", "Interest", "Duration", "Pace"]) {
    const s = p.getByLabel(n, { exact: true });
    for (const v of await s.locator("option").evaluateAll((L) => L.map((o) => o.value).filter(Boolean))) {
      await s.selectOption(v);
      const k = await cards();
      say(k > 0 && k <= all, `${width}: ${n} ${v} shows ${k}`);
    }
    await s.selectOption("");
  }
  await p.goto(`${BASE}/destinations/canada/bc/ucluelet`, { waitUntil: "load" });
  await p.locator(".lm-months button").nth(6).click();
  say(/July is/.test(await p.locator(".lm-say").innerText()), `${width}: the month does not change`);
  await p.getByRole("button", { name: "Photos", exact: true }).click();
  say(await p.locator(".lm-wide").count(), `${width}: the photo view does not open`);
  /* A region pressed on the map of the island opens that region in the list beside it. */
  if (width === 1440) {
    await p.goto(`${BASE}/destinations/canada/bc/vancouver-island`, { waitUntil: "load" });
    const frame = p.locator(".lm-frame");
    await frame.scrollIntoViewIfNeeded();
    await p.waitForTimeout(6000);
    const box = await frame.locator("canvas").boundingBox(), hit = new Set();
    for (let y = .15; y < .9 && hit.size < 4; y += .09)
      for (let x = .25; x < .85 && hit.size < 4; x += .1) {
        await p.mouse.click(box.x + box.width * x, box.y + box.height * y);
        await p.waitForTimeout(250);
        const on = await frame.locator("section.on h3").allInnerTexts();
        if (on.length) { hit.add(on[0]); await frame.locator("section.on h3 button").click(); await p.waitForTimeout(700); }
      }
    say(hit.size >= 3, `the map opens ${hit.size} regions when pressed: ${[...hit].join(", ")}`);
  }
  await c.close();
}
await b.close();
console.log(bad.length ? bad.join("\n") : `every control works on ${trips.length} itineraries, the filters, months, photo view and map regions, at 1440 and 375`);
process.exit(bad.length ? 1 : 0);
