"use client";

import { useSyncExternalStore } from "react";
import { Tabs } from "@arctrips/ui/navigation";

type Section = { id: string; label: string };

/* In-page tabs for the province and region pages. The underline follows the section under the sticky bar:
   a section is current once its top passes its own scroll margin (where a tab click lands it), the last one
   is current at the foot of the page, and Overview above the first. */

function subscribe(fn: () => void) {
  window.addEventListener("scroll", fn, { passive: true });
  window.addEventListener("resize", fn);
  window.addEventListener("hashchange", fn);
  return () => {
    window.removeEventListener("scroll", fn);
    window.removeEventListener("resize", fn);
    window.removeEventListener("hashchange", fn);
  };
}

function inView(ids: string[]): string {
  const doc = document.documentElement;
  if (ids.length && window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) return ids[ids.length - 1];
  let current = "overview";
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!el) continue;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (el.getBoundingClientRect().top <= margin + 1) current = id;
  }
  return current;
}

export default function SectionTabs({ label, sections }: { label: string; sections: Section[] }) {
  const ids = sections.map((s) => s.id);
  const key = ids.join(",");
  const value = useSyncExternalStore(
    subscribe,
    () => inView(key ? key.split(",") : []),
    () => "overview",
  );
  return (
    <Tabs
      label={label}
      variant="underline"
      hairline={false}
      fit="hug"
      value={value}
      tabs={[{ id: "overview", label: "Overview", href: "#main" }, ...sections.map((s) => ({ id: s.id, label: s.label, href: `#${s.id}` }))]}
    />
  );
}
