"use client";

import { useSyncExternalStore } from "react";
import { SegmentedControl } from "@arctrips/ui/buttons-and-links";
import { NAV_KEY, NAV_OPTIONS, type NavOption } from "./options";

/* Review tool, not part of any option: picks which navigation the page shows. */
const listeners = new Set<() => void>();
const read = (): NavOption => (document.documentElement.dataset.nav as NavOption) || "current";
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

function pick(v: string) {
  document.documentElement.dataset.nav = v;
  try {
    localStorage.setItem(NAV_KEY, v);
  } catch {}
  listeners.forEach((fn) => fn());
}

export default function OptionSwitcher() {
  const value = useSyncExternalStore(subscribe, read, () => "current" as NavOption);
  const option = NAV_OPTIONS.find((o) => o.value === value) ?? NAV_OPTIONS[0];
  return (
    <aside aria-label="Navigation options under review" className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-measure flex-col gap-3 rounded-card border border-neutral-150 bg-paper p-4 shadow-raise md:flex-row md:items-center md:gap-4">
      <div className="w-fit shrink-0">
        <SegmentedControl label="Navigation option" value={value} onChange={pick} options={NAV_OPTIONS.map((o) => ({ value: o.value, label: o.label }))} size="sm" appearance="track" />
      </div>
      <p aria-live="polite" className="text-control text-neutral-600">
        <span className="font-semibold text-neutral-900">{option.title}.</span> {option.text}
      </p>
    </aside>
  );
}
