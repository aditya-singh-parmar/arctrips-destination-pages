"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { Button } from "@arctrips/ui/buttons-and-links";
import { Logo } from "@arctrips/ui/foundations";
import { MobileMenu } from "@arctrips/ui/navigation";
import type { RegionMenu } from "../../_lib/navdata";
import { href, route } from "../../_lib/urls";
import { NAV, barRow, barShell, linkBase, linkCurrent, linkRest } from "./shared";

/* Option C. Destinations opens a panel with every town by region, so any town is two clicks from any page.
   The panel closes on Escape, on a click outside it, and when the page changes. */

export default function PanelHeader({ regions, path, active }: { regions: RegionMenu[]; path: string; active: string }) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const shell = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenAt(null);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!shell.current?.contains(e.target as Node)) setOpenAt(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const destActive = active === NAV[0].href;
  return (
    <header ref={shell} className={barShell}>
      <div className={barRow}>
        <div className="flex min-w-0 items-center gap-header-gap">
          <Link href={href(route.home())} aria-label="ArcTrips home" className="inline-flex min-h-tap shrink-0 items-center rounded-full">
            <Logo size="md" decorative />
          </Link>
        </div>
        <nav aria-label="Main" className="hidden @5xl:block">
          <ul className="flex items-center gap-1 whitespace-nowrap">
            <li>
              <button
                ref={button}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenAt(open ? null : path)}
                className={`${linkBase} ${destActive || open ? linkCurrent : linkRest}`}
              >
                Destinations
                <ChevronDown aria-hidden size={16} strokeWidth={2} className={`shrink-0 transition-transform duration-150 ease-arc ${open ? "rotate-180" : ""}`} />
              </button>
              <div id={panelId} hidden={!open} className="absolute inset-x-0 top-full border-b border-neutral-150 bg-paper shadow-raise">
                <div className="mx-auto grid w-full max-w-header-row grid-cols-12 gap-8 px-header-x py-8 md:px-header-md-x lg:px-header-lg-x">
                  {regions.map((r, i) => (
                    <section key={r.id} aria-labelledby={`${panelId}-${r.id}`} className={i === 0 ? "col-span-7" : "col-span-3"}>
                      <h2 id={`${panelId}-${r.id}`} className="pb-3">
                        <Link href={r.href} className="group inline-flex min-h-tap items-center gap-2 rounded-control text-control font-semibold text-navy outline-none hover:text-azure-700 focus-visible:ring-3 focus-visible:ring-azure-600/50">
                          {r.name}
                          <ArrowRight aria-hidden size={16} strokeWidth={2} className="transition-transform duration-150 ease-arc group-hover:translate-x-0.5" />
                        </Link>
                      </h2>
                      <ul className={`grid gap-x-6 border-t border-neutral-150 pt-2 ${i === 0 ? "grid-cols-3" : "grid-cols-1"}`}>
                        {r.towns.map((t) => (
                          <li key={t.href}>
                            <Link
                              href={t.href}
                              aria-current={path === t.href ? "page" : undefined}
                              className="flex min-h-tap items-center rounded-control text-control text-neutral-800 outline-none hover:text-azure-700 focus-visible:ring-3 focus-visible:ring-azure-600/50 aria-[current=page]:font-semibold aria-[current=page]:text-azure-700"
                            >
                              {t.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                  <section aria-labelledby={`${panelId}-plan`} className="col-span-2">
                    <h2 id={`${panelId}-plan`} className="flex min-h-tap items-center pb-3 text-control font-semibold text-navy">
                      Plan
                    </h2>
                    <ul className="border-t border-neutral-150 pt-2">
                      {[
                        { label: "All destinations", href: href(route.destinationsHub()) },
                        { label: "Itineraries", href: href(route.itineraries()) },
                        { label: "Travel guides", href: href(route.guidesHub()) },
                      ].map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="flex min-h-tap items-center rounded-control text-control text-neutral-800 outline-none hover:text-azure-700 focus-visible:ring-3 focus-visible:ring-azure-600/50">
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            </li>
            {NAV.slice(1).map((n) => (
              <li key={n.href}>
                {n.href.startsWith("/") ? (
                  <Link href={n.href} aria-current={active === n.href ? "page" : undefined} className={`${linkBase} ${active === n.href ? linkCurrent : linkRest}`}>
                    {n.label}
                  </Link>
                ) : (
                  <a href={n.href} className={`${linkBase} ${linkRest}`}>
                    {n.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center justify-end gap-2">
          <Button href={href(route.search())} variant="outline" iconStart={Search} ariaLabel="Search destinations, guides and itineraries">
            <span className="hidden sm:inline">Search</span>
          </Button>
          <div className="@5xl:hidden">
            <MobileMenu label="Menu" activeHref={path} groups={[{ label: "Explore", items: NAV }, ...regions.map((r) => ({ label: r.name, items: [{ label: `All of ${r.name}`, href: r.href }, ...r.towns] }))]} />
          </div>
        </div>
      </div>
    </header>
  );
}
