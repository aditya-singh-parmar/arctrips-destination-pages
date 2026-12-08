"use client";

import { useEffect, useState } from "react";

/**
 * The id of the section in view: the last one, in reading order, that touches
 * the band between the header and 40% down the viewport. Returns undefined
 * until a section has been seen. Pass enabled=false to skip observing.
 * Internal to the category and to the docs shell, not exported from the barrel.
 */
export function useScrollSpy(ids: readonly string[], enabled = true): string | undefined {
  const [spy, setSpy] = useState<{ key: string; id: string } | null>(null);
  const key = ids.join("\n");

  useEffect(() => {
    if (!enabled || key === "") return;
    const list = key.split("\n");
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const inView = list.filter((id) => visible.has(id));
        if (inView.length > 0) setSpy({ key, id: inView[inView.length - 1] });
      },
      { rootMargin: "-80px 0px -60% 0px" },
    );
    for (const id of list) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, [key, enabled]);

  return enabled && spy && spy.key === key ? spy.id : undefined;
}
