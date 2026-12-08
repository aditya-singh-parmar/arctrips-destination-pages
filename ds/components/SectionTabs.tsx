"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "../cx";

/**
 * The page's sections as tabs, sticky under the header (D-29). The tab of the section in view is marked, and the
 * row scrolls itself to keep that tab visible on a phone. Plain anchor links, so it works before hydration.
 */
export function SectionTabs({ label, tabs }: { label: string; tabs: { id: string; label: string }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = tabs.map((t) => document.getElementById(t.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const pick = () => {
      const line = 64 + 52 + 24;
      let cur = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      setActive(cur);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    return () => window.removeEventListener("scroll", pick);
  }, [tabs]);

  useEffect(() => {
    /* Scroll the tab row sideways only. scrollIntoView on a sticky element also scrolls the page back
       toward the element's resting place, which made the page jump on every section change. */
    const ul = row.current;
    const el = ul?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (!ul || !el) return;
    const pad = 20;
    const left = el.offsetLeft - ul.offsetLeft;
    const right = left + el.offsetWidth;
    if (left - pad < ul.scrollLeft) ul.scrollTo({ left: left - pad, behavior: "smooth" });
    else if (right + pad > ul.scrollLeft + ul.clientWidth) ul.scrollTo({ left: right + pad - ul.clientWidth, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label={label} className="sticky top-header z-30 border-b border-neutral-150 bg-paper/95 backdrop-blur-md">
      <ul ref={row} className="scrollbar-none mx-auto scroll-px-gutter flex h-tabs max-w-wrap items-stretch gap-6 overflow-x-auto px-gutter md:gap-8">
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <li key={t.id} data-tab={t.id} className="flex shrink-0">
              <a
                href={`#${t.id}`}
                aria-current={on ? "location" : undefined}
                className={cx(
                  "relative flex items-center text-label font-medium whitespace-nowrap transition-colors duration-200",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors",
                  on ? "text-neutral-900 after:bg-azure-600" : "text-neutral-600 after:bg-transparent hover:text-neutral-900 hover:after:bg-neutral-300",
                )}
              >
                {t.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
