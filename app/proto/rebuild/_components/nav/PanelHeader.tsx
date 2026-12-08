"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { ArrowRight, BookOpen, ChevronDown, Compass, Map, Menu, Route, Search, type LucideIcon } from "lucide-react";
import { Button, IconButton } from "@arctrips/ui/buttons-and-links";
import { Logo } from "@arctrips/ui/foundations";
import { Drawer } from "@arctrips/ui/overlays";
import type { RegionMenu, TownLink } from "../../_lib/navdata";
import { href, route } from "../../_lib/urls";
import { barRow, barShell } from "./shared";

/* Option C, in the ArcTrips Stays guest look: 6px controls, dark links with an azure tint on the current one.
   Destinations opens a panel with every town by region, so any town is two clicks from any page.
   The panel closes on Escape, on a click outside it, and when the page changes. */

const focus = "outline-none focus-visible:ring-3 focus-visible:ring-azure-600/50";
const navLink = `inline-flex min-h-tap items-center gap-1.5 rounded-control px-3.5 text-control font-medium whitespace-nowrap transition-colors duration-150 ease-arc ${focus}`;
const navRest = "text-neutral-800 hover:bg-neutral-50 active:bg-neutral-100";
const navCurrent = "bg-azure-100 text-azure-800";

const PLAN: { label: string; text: string; href: string; icon: LucideIcon }[] = [
  { label: "Experiences", text: "Things to do across BC", href: href(route.experiences("bc")), icon: Compass },
  { label: "Itineraries", text: "Day-by-day plans", href: href(route.itineraries()), icon: Route },
  { label: "Travel guides", text: "Wildlife, seasons, food", href: href(route.guidesHub()), icon: BookOpen },
  { label: "All destinations", text: "Every town by region", href: href(route.destinationsHub()), icon: Map },
];

function TownRow({ town, current }: { town: TownLink; current: boolean }) {
  return (
    <Link
      href={town.href}
      aria-current={current ? "page" : undefined}
      className={`group -mx-2 flex items-center gap-3 rounded-control p-2 transition-colors duration-150 ease-arc hover:bg-neutral-50 aria-[current=page]:bg-azure-100 ${focus}`}
    >
      {town.thumb ? <Image src={town.thumb} alt="" width={40} height={40} className="size-10 shrink-0 rounded-control object-cover" /> : <span aria-hidden className="size-10 shrink-0 rounded-control bg-neutral-100" />}
      <span className="text-control font-medium text-neutral-900 group-hover:text-azure-700 group-aria-[current=page]:text-azure-800">{town.label}</span>
    </Link>
  );
}

function RegionHead({ id, region }: { id: string; region: RegionMenu }) {
  return (
    <h2 id={id} className="mb-2 flex border-b border-neutral-150 pb-2 text-control">
      <Link href={region.href} className={`group inline-flex items-center gap-1.5 rounded-control text-control font-semibold text-neutral-900 hover:text-azure-700 ${focus}`}>
        {region.name}
        <ArrowRight aria-hidden size={16} strokeWidth={2} className="text-azure-600 transition-transform duration-150 ease-arc group-hover:translate-x-0.5" />
      </Link>
    </h2>
  );
}

function PlanList() {
  return (
    <ul className="flex flex-col">
      {PLAN.map((p) => (
        <li key={p.href}>
          <Link href={p.href} className={`group -mx-2 flex items-center gap-3 rounded-control p-2 transition-colors duration-150 ease-arc hover:bg-neutral-50 ${focus}`}>
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-control bg-azure-100 text-azure-700">
              <p.icon size={20} strokeWidth={2} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-control font-medium text-neutral-900 group-hover:text-azure-700">{p.label}</span>
              <span className="text-control text-neutral-600">{p.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* Below 1024px: one drawer with the same rows, regions first because finding a town is the job. */
function MobileNav({ regions, path, id }: { regions: RegionMenu[]; path: string; id: string }) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const close = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a")) setOpenAt(null);
  };
  return (
    <>
      <IconButton icon={Menu} label="Open menu" variant="outline" size="md" onClick={() => setOpenAt(path)} />
      <Drawer open={open} onClose={() => setOpenAt(null)} title="Menu">
        <div onClick={close} className="flex flex-col gap-6">
          {regions.map((r) => (
            <section key={r.id} aria-labelledby={`${id}-m-${r.id}`}>
              <RegionHead id={`${id}-m-${r.id}`} region={r} />
              <ul className="flex flex-col">
                {r.towns.map((t) => (
                  <li key={t.href}>
                    <TownRow town={t} current={path === t.href} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section aria-labelledby={`${id}-m-plan`}>
            <h2 id={`${id}-m-plan`} className="mb-2 flex border-b border-neutral-150 pb-2 text-control font-semibold text-neutral-900">
              Plan your trip
            </h2>
            <PlanList />
          </section>
        </div>
      </Drawer>
    </>
  );
}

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

  const destActive = active === href(route.destinationsHub());
  const [lead, ...rest] = regions;
  /* Hermelie's order (2026-12-04, D-32): Destinations, Experiences, Itineraries, Travel guides. Stays sits in the
     stay bands and the footer. */
  const links = [
    { label: "Experiences", href: href(route.experiences("bc")) },
    { label: "Itineraries", href: href(route.itineraries()) },
    { label: "Travel guides", href: href(route.guidesHub()) },
  ];
  return (
    <header ref={shell} className={barShell}>
      <div className={barRow}>
        <Link href={href(route.home())} aria-label="ArcTrips home" className="inline-flex min-h-tap shrink-0 items-center rounded-control">
          <Logo size="md" decorative />
        </Link>
        <nav aria-label="Main" className="hidden @5xl:block">
          <ul className="flex items-center gap-1">
            <li>
              <button ref={button} type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpenAt(open ? null : path)} className={`${navLink} ${destActive || open ? navCurrent : navRest}`}>
                Destinations
                <ChevronDown aria-hidden size={16} strokeWidth={2} className={`shrink-0 transition-transform duration-150 ease-arc ${open ? "rotate-180" : ""}`} />
              </button>
              <div id={panelId} hidden={!open} className="absolute inset-x-0 top-full border-y border-neutral-150 bg-paper shadow-raise">
                <div className="mx-auto grid w-full max-w-header-row grid-cols-12 gap-x-10 px-header-x py-6 md:px-header-md-x lg:px-header-lg-x">
                  <section aria-labelledby={`${panelId}-${lead.id}`} className="col-span-7">
                    <RegionHead id={`${panelId}-${lead.id}`} region={lead} />
                    <ul className="grid grid-cols-3 gap-x-4">
                      {lead.towns.map((t) => (
                        <li key={t.href}>
                          <TownRow town={t} current={path === t.href} />
                        </li>
                      ))}
                    </ul>
                  </section>
                  <div className="col-span-2 flex flex-col gap-6">
                    {rest.map((r) => (
                      <section key={r.id} aria-labelledby={`${panelId}-${r.id}`}>
                        <RegionHead id={`${panelId}-${r.id}`} region={r} />
                        <ul>
                          {r.towns.map((t) => (
                            <li key={t.href}>
                              <TownRow town={t} current={path === t.href} />
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                  <section aria-labelledby={`${panelId}-plan`} className="col-span-3 border-l border-neutral-150 pl-10">
                    <h2 id={`${panelId}-plan`} className="mb-2 flex border-b border-neutral-150 pb-2 text-control font-semibold text-neutral-900">
                      Plan your trip
                    </h2>
                    <PlanList />
                  </section>
                </div>
              </div>
            </li>
            {links.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={active === n.href ? "page" : undefined} className={`${navLink} ${active === n.href ? navCurrent : navRest}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <Button href={href(route.search())} variant="outline" iconStart={Search} ariaLabel="Search destinations, guides and itineraries">
            <span className="hidden sm:inline">Search</span>
          </Button>
          <div className="@5xl:hidden">
            <MobileNav regions={regions} path={path} id={panelId} />
          </div>
        </div>
      </div>
    </header>
  );
}
