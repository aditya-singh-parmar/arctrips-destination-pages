/* Reads every page of the site as a visitor sees it and saves it as text, one file a page, for checks.mjs.
   usage: QA_BASE=http://127.0.0.1:3000 node scripts/gate/crawl.mjs <folder> */
import fs from "node:fs";
import { chromium } from "@playwright/test";
const BASE = (process.env.QA_BASE ?? "http://127.0.0.1:3000").replace(/\/$/, ""), OUT = process.argv[2];
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
const all = [...xml.matchAll(/<loc>([^<]+)</g)].map((m) => new URL(m[1]).pathname), work = [...all];
const browser = await chromium.launch();
let done = 0, failed = 0;
function read() {
  const out = [], sq = (s) => (s ?? "").replace(/\s+/g, " ").trim(), src = (n) => decodeURIComponent(n.getAttribute("src") ?? "").replace(/^.*?url=/, "").split("&")[0].split("/").slice(-2).join("/");
  const walk = (e) => {
    for (const n of e.childNodes) {
      if (n.nodeType === 3) { const s = sq(n.textContent); if (s) out.push(s); continue; }
      if (n.nodeType !== 1) continue;
      const g = n.tagName;
      if (/^(SCRIPT|STYLE|SVG|CANVAS)$/i.test(g)) continue;
      if (n.classList.contains("lm-map")) { out.push("[LIVING MAP]"); continue; }
      const t = sq(n.innerText) || sq(n.textContent);
      if (/^H[1-6]$/.test(g)) { out.push(`\n${"#".repeat(+g[1])} ${t}`); n.querySelectorAll("a").forEach((x) => out.push(`[LINK "${t}" -> ${x.getAttribute("href")}]`)); }
      else if (g === "IMG") out.push(`[IMG ${n.alt} | ${src(n)}]`);
      else if (g === "A") { n.querySelectorAll("img").forEach((i) => out.push(`[IMG ${i.alt} | ${src(i)}]`)); out.push(`[LINK "${t}" -> ${n.getAttribute("href")}]`); }
      else if (g === "OPTION") out.push(`- ${t}`);
      else if (g === "OPTGROUP") { out.push(`[GROUP ${n.label}]`); walk(n); }
      else if (g === "BUTTON") out.push(`[BUTTON "${t || n.getAttribute("aria-label")}"]`);
      else if (g === "DETAILS" && "more" in n.dataset) { out.push(`[FOLD "${sq(n.querySelector("summary").textContent)}"]`); [...n.children].slice(1).forEach(walk); }
      else if (g === "DETAILS") out.push(`[Q&A] ${sq(n.querySelector("summary")?.textContent)} || ${sq([...n.children].slice(1).map((c) => { const L = [...c.querySelectorAll("p, li")]; return L.length ? L.map((x) => x.textContent).join(" ") : c.textContent; }).join(" "))}`);
      else if (g === "P" && !n.querySelector("img,button") && t !== sq(n.querySelector("a")?.textContent)) { out.push(t); n.querySelectorAll("a").forEach((a) => out.push(`[LINK "${sq(a.textContent)}" -> ${a.getAttribute("href")}]`)); }
      else if (/^(LI|DT|DD|TD|TH)$/.test(g) && !n.querySelector("img,a,button,h2,h3,h4,p")) out.push((g === "LI" ? "- " : g === "DT" ? "* " : "") + t);
      else walk(n);
    }
  };
  walk(document.querySelector("main"));
  const nav = [...document.querySelectorAll("header a, footer a, header button")].map((a) => `[NAV "${sq(a.textContent) || a.getAttribute("aria-label")}" -> ${a.getAttribute("href") ?? ""}]`);
  if (document.querySelector('input[type=search],[role=search]')) nav.push("[SEARCH FIELD]");
  out.push("\n# NAVIGATION", ...nav, ...new Set([...document.querySelectorAll("main img")].map((i) => `[SRC ${decodeURIComponent(i.getAttribute("src") ?? "").replace(/^\/_next\/image\?url=/, "").split("&w=")[0]}]`)));
  document.querySelectorAll("[id]").forEach((e) => out.push(`[ID ${e.id}]`));
  return `${document.title}\n${out.join("\n")}`;
}
const run = async () => {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  let p = await c.newPage(), n = 0;
  while (work.length) {
    const u = work.shift();
    if (++n % 30 === 0) { await p.close(); p = await c.newPage(); }
    try {
      await p.goto(BASE + u, { waitUntil: "load", timeout: 45000 });
      fs.writeFileSync(`${OUT}/${u.slice(1).replaceAll("/", "__")}.txt`, `${u}\n${await p.evaluate(read)}`);
      done++;
    } catch (e) { failed++; console.log("could not read", u, e.message.slice(0, 90)); }
  }
  await c.close();
};
await Promise.all([run(), run(), run(), run()]);
/* A picture that does not load is a missing picture. */
const pics = new Set(), dead = [];
for (const f of fs.readdirSync(OUT)) for (const m of fs.readFileSync(`${OUT}/${f}`, "utf8").matchAll(/\[SRC ([^\]]+)\]/g)) pics.add(m[1]);
const L = [...pics];
await Promise.all(Array.from({ length: 12 }, async () => { while (L.length) { const u = L.pop(); const r = await fetch(new URL(u, BASE), { method: "HEAD" }).catch(() => null); if (!r?.ok) dead.push(u); } }));
fs.writeFileSync(`${OUT}/_dead-images.json`, JSON.stringify(dead));
console.log(`${pics.size} pictures asked for, ${dead.length} do not answer`);
await browser.close();
console.log(`${done} of ${all.length} pages read`);
process.exit(failed ? 1 : 0);
