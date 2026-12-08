"use client";

import NavAnchor from "./NavAnchor";
import { useScrollSpy } from "./useScrollSpy";

export type OnThisPageItem = { href: string; label: string };

export type OnThisPageProps = {
  /** The sections of the page. A hash href such as "#text-field" targets an element id on the page. */
  items: OnThisPageItem[];
  /** The section in view. Leave it out and the component watches the page itself, using the hash hrefs. */
  activeHref?: string;
  /** The heading and the accessible name of the navigation. Default "On this page". */
  label?: string;
  /** Stay in view below the header while the page scrolls. Default true. */
  sticky?: boolean;
};

const linkBase = "flex min-h-8 items-center px-3 text-control-sm transition-colors duration-150 ease-arc";
const linkRest = "font-normal text-neutral-600 hover:text-neutral-900 active:text-azure-700";
const linkCurrent = "font-semibold text-azure-700";

/**
 * The right-hand rail listing the sections of the current page, with the
 * section in view marked. Place it in a column that shows from 1280px up; it
 * has no place on a narrower page. Client component (scroll spy).
 */
export default function OnThisPage({ items, activeHref, label = "On this page", sticky = true }: OnThisPageProps) {
  const spied = useScrollSpy(
    items.map((item) => (item.href.startsWith("#") ? item.href.slice(1) : "")).filter(Boolean),
    activeHref === undefined,
  );
  const current = activeHref ?? (spied ? `#${spied}` : undefined);
  if (items.length === 0) return null;

  return (
    <nav aria-label={label} className={["flex w-full flex-col gap-3", sticky ? "sticky top-24 max-h-screen overflow-y-auto pb-24" : ""].filter(Boolean).join(" ")}>
      <p className="px-3 text-control font-semibold text-neutral-900">{label}</p>
      <ul className="flex flex-col border-l border-neutral-150">
        {items.map((item) => {
          const isCurrent = item.href === current;
          return (
            <li key={item.href}>
              <NavAnchor href={item.href} current={isCurrent ? "location" : undefined} className={`${linkBase} ${isCurrent ? linkCurrent : linkRest}`}>
                {item.label}
              </NavAnchor>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
