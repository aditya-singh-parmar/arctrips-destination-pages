import { chromium } from "@playwright/test";
import { LEGACY } from "./lib/legacy-urls.mjs";

/* Loads every page of the site in Chromium, at 375 and 1440, from the running server's own sitemap.xml (the
   pages the records produce, D-36). A page fails on a console or page error, a failed request, sideways scroll,
   or a link to an internal path that is not a page. Then every URL the retired static site served must still
   answer: 200, or a redirect that ends on a 200. QA_BASE points it at a server (npm start) or the live site. */
const BASE = (process.env.QA_BASE || "http://127.0.0.1:3000").replace(/\/$/, "");
const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const pages = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const VALID = new Set([...pages, "/", "/design-system"]);

const b = await chromium.launch();
let bad = 0;
for (const width of [375, 1440]) {
  const ctx = await b.newContext({ viewport: { width, height: 900 } });
  let errs = [];
  const open = async () => {
    const pg = await ctx.newPage();
    pg.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 140)));
    pg.on("pageerror", (e) => errs.push("PAGEERROR " + String(e.message).slice(0, 140)));
    pg.on("requestfailed", (r) => errs.push("FAILED " + r.url().slice(0, 140)));
    pg.on("response", (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url().slice(0, 140)}`));
    return pg;
  };
  let pg = await open();
  let seen = 0;
  for (const p of pages) {
    /* A fresh tab now and then: the maps of hundreds of pages add up in one. */
    if (++seen % 40 === 0) {
      await pg.close();
      pg = await open();
    }
    errs = [];
    await pg.goto(BASE + p, { waitUntil: "load", timeout: 30000 }).catch((e) => errs.push("NAV " + e.message));
    const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 0);
    const hrefs = await pg.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"))).catch(() => []);
    const broken = [...new Set(hrefs.filter((h) => h && h[0] === "/" && !h.startsWith("//") && !VALID.has(h.split(/[?#]/)[0])))];
    /* Every destination page is the living map (D-50, D-51): the province, the hub, regions and towns. */
    if (/^\/destinations(\/canada\/bc(\/[a-z-]+)?)?$/.test(p) && !p.endsWith("/things-to-do") && !(await pg.locator(".lm-map").count())) errs.push("NO LIVING MAP");
    if (errs.length || overflow > 0 || broken.length) {
      bad++;
      console.log(`### ${width} ${p}`);
      if (overflow > 0) console.log(`   OVERFLOW ${overflow}px`);
      if (broken.length) console.log(`   BROKEN LINKS ${broken.slice(0, 6).join(", ")}`);
      errs.slice(0, 4).forEach((e) => console.log(`   ERR ${e}`));
    }
  }
  await ctx.close();
}
await b.close();

let lost = 0;
for (const url of Object.values(LEGACY)) {
  const r = await fetch(BASE + url, { redirect: "follow" });
  if (r.status !== 200) {
    lost++;
    console.log(`### OLD URL ${url} -> ${r.status}`);
  }
}
const total = pages.length * 2;
console.log(`\n${bad} of ${total} page loads with problems; ${lost} of ${Object.keys(LEGACY).length} old URLs not answering`);
process.exit(bad || lost ? 1 : 0);
