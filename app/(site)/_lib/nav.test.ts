import { describe, expect, it } from "vitest";
import { LEGACY } from "../../../scripts/lib/legacy-urls.mjs";
import { allTowns } from "./content";
import { activityTabs, planTabs, townTabs, trail } from "./nav";
import { pages } from "./pages";

const served = pages();
const strip = (h: string) => h.replace(/#.*$/, "") || "/";

describe("rebuild URLs and navigation are generated from the records", () => {
  it("serves every URL the static site served, at the same address (D-36)", () => {
    const old = Object.values(LEGACY);
    const missing = old.filter((r) => !served.has(r));
    expect(missing).toEqual([]);
    expect(old.length).toBeGreaterThan(90);
  });

  it("hides Mainland and Canada from the breadcrumb and keeps Vancouver Island", () => {
    expect(trail("whistler").map((c) => c.label)).toEqual(["British Columbia", "Whistler"]);
    expect(trail("sidney").map((c) => c.label)).toEqual(["British Columbia", "Vancouver Island", "Sidney"]);
    expect(trail("long-beach").map((c) => c.label)).toEqual(["British Columbia", "Vancouver Island", "Tofino", "Long Beach"]);
    expect(trail("mainland").map((c) => c.label)).toEqual(["British Columbia", "The Mainland"]);
  });

  it("points every crumb and tab at a page that exists", () => {
    const links = allTowns().flatMap((t) => [
      ...trail(t.id).flatMap((c) => (c.href ? [c.href] : [])),
      ...townTabs(t.id).map((x) => x.href),
      ...activityTabs(t.id).map((x) => x.href),
      ...(served.has(strip(planTabs(t.id)[0].href)) ? planTabs(t.id).map((x) => x.href) : []),
    ]);
    const dead = [...new Set(links.map(strip))].filter((p) => !served.has(p));
    expect(dead).toEqual([]);
  });
});
