import fs from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../../../next.config";
import { LEGACY } from "../../../scripts/lib/legacy-urls.mjs";
import { allArticles, allItineraries, allTowns, getGuide } from "./content";
import { tiles } from "./experiences";
import { activityExplorer, townExplorer } from "./explore";
import { islandFrame } from "./island";
import { activityTabs, trail } from "./nav";
import { navRegions } from "./navdata";
import { pages } from "./pages";

const urls = pages();

describe("the Destinations panel", () => {
  it("has the small photo of every town on disk", () => {
    const lost = navRegions().flatMap((r) => r.towns).filter((t) => t.thumb?.startsWith("/") && !fs.existsSync(`public${t.thumb}`)).map((t) => t.id);
    expect(lost).toEqual([]);
  });
});

describe("URLs", () => {
  it("keeps every URL the old site had: a page, or a permanent redirect to one", async () => {
    const moved = new Map((await config.redirects!()).map((r) => [r.source, r.destination]));
    const lost = Object.values(LEGACY as Record<string, string>).filter((u) => !urls.has(u) && !urls.has(moved.get(u) ?? ""));
    expect(lost).toEqual([]);
  });
  it("sends every redirect to a page that exists", async () => {
    const dead = (await config.redirects!()).filter((r) => !r.source.startsWith("/proto") && !urls.has(r.destination) && r.destination !== "/destinations").map((r) => r.destination);
    expect(dead.filter((d) => !(d === "/search" || d.endsWith("/restaurants")))).toEqual([]);
  });
  it("gives each activity of a town its own page", () => {
    for (const t of allTowns()) for (const tab of activityTabs(t.id)) expect(urls.has(tab.href), tab.href).toBe(true);
  });
  it("never shows Canada in a breadcrumb", () => {
    for (const t of allTowns()) expect(trail(t.id).map((c) => c.label)).not.toContain("Canada");
  });
});

describe("records", () => {
  it("orders the west coast towns as agreed (D-50)", () => {
    const order = (id: string) => allTowns().find((t) => t.id === id)!.activities.map((a) => a.activity);
    expect(order("tofino")).toEqual(["whale-watching", "fishing", "surfing", "beaches", "hiking", "storm-watching", "kayaking", "birding"]);
    expect(order("ucluelet")).toEqual(["fishing", "whale-watching", "bear-watching", "hiking", "kayaking", "storm-watching", "birding"]);
    expect(order("victoria")).toEqual(["landmarks", "whale-watching", "kayaking", "arts-and-history", "hiking", "birding"]);
  });
  it("opens the west coast maps on the whole island, then moves in", () => {
    const wide = (id: string) => townExplorer(allTowns().find((t) => t.id === id)!).groups.map((g) => g.at.length === 2 && g.at[0][0] < -128);
    expect(wide("tofino").slice(0, 4)).toEqual([true, true, false, false]);
    expect(wide("ucluelet").slice(0, 3)).toEqual([true, true, false]);
  });
  it("points every map somewhere", () => {
    for (const t of allTowns()) {
      expect(t.at, t.id).toBeDefined();
      for (const g of townExplorer(t).groups) expect(g.at.length, `${t.id} ${g.id}`).toBeGreaterThan(0);
      for (const ta of t.activities) for (const s of activityExplorer(t, ta).spots) if (s.at) expect(Math.hypot((s.at[0] - t.at![0]) * 72, (s.at[1] - t.at![1]) * 111), `${t.id}: ${s.name}`).toBeLessThan(120);
    }
  });
  it("lists the island's towns by region, the uncovered ones without a link", () => {
    const all = islandFrame().regions.flatMap((r) => r.towns);
    expect(all.find((t) => t.name === "Alert Bay")?.href).toBeUndefined();
    for (const n of ["Tofino", "Port Hardy", "Port McNeill", "Telegraph Cove"]) expect(all.find((t) => t.name === n)?.href, n).toBeDefined();
  });
  it("has an article for every experience", () => {
    for (const scope of ["bc", "vancouver-island"] as const) for (const t of tiles(scope)) expect(t.article, `${scope} ${t.id}`).toBeDefined();
  });
  it("carries no em or en dash, link or team note into the copy", () => {
    const bad = /[\u2013\u2014]|https?:|istock|SEO title|Coming Soon/;
    for (const a of allArticles()) {
      expect(a.title, a.slug).not.toMatch(bad);
      expect(a.dek, a.slug).not.toMatch(bad);
      for (const b of a.blocks) if ("text" in b) expect(b.text, a.slug).not.toMatch(bad);
    }
  });
  it("shows no photograph without alt text", () => {
    for (const a of allArticles()) for (const b of a.blocks) if (b.type === "figure") expect(b.photo.alt.length, a.slug).toBeGreaterThan(8);
  });
  it("has every itinerary and guide the island page features", () => {
    for (const s of ["7-day-family-road-trip-around-vancouver-island", "wild-west-coast-journey", "three-days-in-victoria-and-the-cowichan-valley", "five-day-ucluelet-fishing-adventure", "ten-days-from-victoria-to-ucluelet"]) expect(allItineraries().some((i) => i.slug === s), s).toBe(true);
    for (const s of ["best-places-to-visit-on-vancouver-island", "best-beaches-on-vancouver-island", "pacific-rim-whale-festival", "where-to-stay-on-vancouver-island", "best-scenic-drives-on-vancouver-island"]) expect(getGuide(s), s).toBeDefined();
  });
  it("keeps the team's own notes out of what a reader sees", () => {
    const leaks = allArticles().filter((a) => /SEO (title|element)|URL slug|Primary keyword|Meta description|Related guides?:|replace with [A-Z]|\$\d+, \$\d+ ?\//.test(JSON.stringify([a.blocks, a.faqs]))).map((a) => a.slug);
    expect(leaks).toEqual([]);
  });
});
