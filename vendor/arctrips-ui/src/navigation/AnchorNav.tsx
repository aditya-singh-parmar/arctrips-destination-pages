"use client";

import { useEffect, useState } from "react";

export type AnchorItem = { id: string; label: string };

export type AnchorNavProps = {
  /** Each id must exist on the page. Give the target scroll-mt-24 so the header does not cover it. */
  items: AnchorItem[];
  /** The accessible name of the navigation. Default "On this page". */
  label?: string;
  orientation?: "horizontal" | "vertical";
};

const horizontalLink =
  "inline-flex min-h-tap items-center rounded-full border px-4 text-control font-medium whitespace-nowrap transition-colors duration-150 ease-arc";
const horizontalRest = "border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 active:bg-azure-100";
const horizontalCurrent = "border-azure-600 bg-azure-100 text-azure-800";

const verticalLink = "flex min-h-tap items-center rounded-control px-3 text-control font-medium transition-colors duration-150 ease-arc";
const verticalRest = "text-neutral-900 hover:bg-azure-100 hover:text-azure-800 active:bg-azure-200";
const verticalCurrent = "bg-azure-100 text-azure-800";

/**
 * A row of in-page links that marks the section in view. The links are plain
 * hash anchors, so they work without JavaScript and respect reduced motion.
 * Client component (scroll spy only).
 */
export default function AnchorNav({ items, label = "On this page", orientation = "horizontal" }: AnchorNavProps) {
  const [active, setActive] = useState<string | null>(null);
  const idKey = items.map((i) => i.id).join(",");

  useEffect(() => {
    const ids = idKey.split(",");
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // The last section in reading order that touches the top band wins.
        const inView = ids.filter((id) => visible.has(id));
        if (inView.length > 0) setActive(inView[inView.length - 1]);
      },
      { rootMargin: "0px 0px -60% 0px" },
    );
    for (const id of ids) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, [idKey]);

  const horizontal = orientation === "horizontal";
  return (
    <nav aria-label={label}>
      <ul className={horizontal ? "flex gap-2 overflow-x-auto p-1 pb-2" : "flex flex-col gap-1"}>
        {items.map((item) => {
          const isCurrent = item.id === active;
          const classes = horizontal
            ? `${horizontalLink} ${isCurrent ? horizontalCurrent : horizontalRest}`
            : `${verticalLink} ${isCurrent ? verticalCurrent : verticalRest}`;
          return (
            <li key={item.id} className={horizontal ? "shrink-0" : undefined}>
              <a href={`#${item.id}`} aria-current={isCurrent ? "location" : undefined} className={classes}>
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
