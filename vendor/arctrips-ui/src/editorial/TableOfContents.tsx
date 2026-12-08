"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { TocItem } from "../lib/editorial";

export type TableOfContentsProps = {
  /** The article's h2 headings. Each id must exist on the page (use tocItems from lib/editorial). */
  items: readonly TocItem[];
  /** The visible title and the accessible name. Default "On this page". */
  label?: string;
};

const link = "flex min-h-tap items-center rounded-control px-3 text-control-sm transition-colors duration-150 ease-arc";
const linkRest = "font-medium text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900 active:bg-azure-100 active:text-azure-700";
const linkCurrent = "bg-azure-100 font-semibold text-azure-700";

/**
 * The sections of an article. From xl up it is a sticky list that marks the
 * section being read; below xl it is a closed disclosure so it does not push
 * the article down. The links are plain hash anchors and work without
 * JavaScript. Client component (scroll spy and the disclosure only).
 */
export default function TableOfContents({ items, label = "On this page" }: TableOfContentsProps) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);
  const disclosure = useRef<HTMLDetailsElement>(null);
  const idKey = items.map((item) => item.id).join(",");

  useEffect(() => {
    if (idKey === "") return;
    const ids = idKey.split(",");
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        // The last heading in reading order inside the upper band wins; the current one stays when none is in the band.
        const inBand = ids.filter((id) => visible.has(id));
        if (inBand.length > 0) setActive(inBand[inBand.length - 1]);
      },
      { rootMargin: "-96px 0px -60% 0px" },
    );
    for (const id of ids) {
      const target = document.getElementById(id);
      if (target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, [idKey]);

  if (items.length === 0) return null;

  const list = (onPick?: () => void) => (
    <ol className="flex flex-col gap-1">
      {items.map((item) => {
        const current = item.id === active;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={current ? "location" : undefined}
              onClick={() => {
                setActive(item.id);
                onPick?.();
              }}
              className={`${link} ${current ? linkCurrent : linkRest}`}
            >
              {item.label}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <nav aria-label={label} className="hidden xl:sticky xl:top-24 xl:flex xl:flex-col xl:gap-2">
        <p className="px-3 text-control font-semibold text-neutral-900">{label}</p>
        {list()}
      </nav>
      <details ref={disclosure} className="group rounded-card border border-neutral-150 xl:hidden">
        <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-4 px-4 text-control font-semibold text-neutral-900 transition-colors duration-150 ease-arc marker:hidden hover:text-azure-700">
          {label}
          <ChevronDown size={20} strokeWidth={2} aria-hidden="true" className="shrink-0 transition-transform duration-250 ease-arc group-open:rotate-180" />
        </summary>
        <nav aria-label={label} className="px-2 pb-4">
          {list(() => {
            if (disclosure.current) disclosure.current.open = false;
          })}
        </nav>
      </details>
    </>
  );
}
