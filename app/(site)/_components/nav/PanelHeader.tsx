"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowRight, BookOpen, ChevronDown, Compass, Map, Menu, Route, X, type LucideIcon } from "lucide-react";
import { ButtonLink } from "../../../../ds/components/Button";
import type { RegionMenu, TownLink } from "../../_lib/navdata";
import { STAYS_URL, route, staysIn } from "../../_lib/urls";
import { barRow, barShell } from "./shared";

/* Option C (D-29, D-31) on the one design system: 6px controls, dark links with an azure tint on the current one.
   Destinations opens a panel with every town by region, so any town is two clicks from any page.
   The panel closes on Escape, on a click outside it, when the mouse leaves it, and when the page changes. */

const navLink = "inline-flex min-h-tap items-center gap-1.5 rounded-control px-3.5 text-body font-medium whitespace-nowrap transition-colors duration-150";
const navRest = "text-neutral-800 hover:bg-neutral-50 active:bg-neutral-100";
const navCurrent = "bg-azure-100 text-azure-800";

const PLAN: { label: string; text: string; href: string; icon: LucideIcon }[] = [
  { label: "Experiences", text: "Things to do across BC", href: route.experiences("bc"), icon: Compass },
  { label: "Itineraries", text: "Day-by-day plans", href: route.itineraries(), icon: Route },
  { label: "Travel guides", text: "Wildlife, seasons, food", href: route.guidesHub(), icon: BookOpen },
  { label: "All destinations", text: "Every town by region", href: route.destinationsHub(), icon: Map },
];

function TownRow({ town, current }: { town: TownLink; current: boolean }) {
  return (
    <Link
      href={town.href}
      aria-current={current ? "page" : undefined}
      className="group -mx-2 flex items-center gap-3 rounded-control p-2 transition-colors duration-150 hover:bg-neutral-50 aria-[current=page]:bg-azure-100"
    >
      {town.thumb ? <Image src={town.thumb} alt="" width={40} height={40} className="size-10 shrink-0 rounded-control object-cover" /> : <span aria-hidden className="size-10 shrink-0 rounded-control bg-neutral-100" />}
      <span className="text-body text-neutral-900 group-hover:text-azure-700 group-aria-[current=page]:text-azure-800">{town.label}</span>
    </Link>
  );
}

function RegionHead({ id, region }: { id: string; region: RegionMenu }) {
  return (
    <h2 id={id} className="mb-2 flex border-b border-neutral-150 pb-2 text-body">
      <Link href={region.href} className="group inline-flex items-center gap-1.5 rounded-control font-semibold text-neutral-900 hover:text-azure-700">
        {region.name}
        <ArrowRight aria-hidden size={17} strokeWidth={1.75} className="text-azure-600 transition-transform duration-200 ease-out-expo group-hover:translate-x-0.5" />
      </Link>
    </h2>
  );
}

function PlanList({ row = false }: { row?: boolean }) {
  return (
    <ul className={row ? "grid grid-cols-4 gap-x-10" : "flex flex-col"}>
      {PLAN.map((p) => (
        <li key={p.href}>
          <Link href={p.href} className="group -mx-2 flex items-center gap-3 rounded-control p-2 transition-colors duration-150 hover:bg-neutral-50">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-control bg-azure-100 text-azure-700">
              <p.icon size={20} strokeWidth={1.75} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-body font-medium text-neutral-900 group-hover:text-azure-700">{p.label}</span>
              <span className="text-small text-neutral-600">{p.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* Below 1024px: one panel under the header with the same rows, regions first because finding a town is the
   job. Closes on Escape, on a link, and when the page changes. */
function MobileNav({ regions, path, id }: { regions: RegionMenu[]; path: string; id: string }) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const close = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a")) setOpenAt(null);
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={`${id}-menu`} onClick={() => setOpenAt(open ? null : path)} className="flex size-11 items-center justify-center rounded-control text-neutral-900 ring-1 ring-neutral-200 ring-inset hover:bg-neutral-50">
        {open ? <X aria-hidden size={20} strokeWidth={1.75} /> : <Menu aria-hidden size={20} strokeWidth={1.75} />}
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>
      <div id={`${id}-menu`} hidden={!open} onClick={close} className="fixed inset-x-0 top-header h-[calc(100dvh-var(--spacing-header))] overflow-y-auto border-t border-neutral-150 bg-paper">
        <nav aria-label="Main" className="mx-auto flex max-w-wrap flex-col gap-6 px-gutter py-6">
          {regions.map((r) => (
            <section key={r.id} aria-labelledby={`${id}-m-${r.id}`}>
              <RegionHead id={`${id}-m-${r.id}`} region={r} />
              <ul className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-6">
                {r.towns.map((t) => (
                  <li key={t.href}>
                    <TownRow town={t} current={path === t.href} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <section aria-labelledby={`${id}-m-plan`}>
            <h2 id={`${id}-m-plan`} className="mb-2 flex border-b border-neutral-150 pb-2 text-body font-semibold text-neutral-900">
              Plan your trip
            </h2>
            <PlanList />
          </section>
        </nav>
      </div>
    </>
  );
}

export default function PanelHeader({ regions, path, active }: { regions: RegionMenu[]; path: string; active: string }) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const shell = useRef<HTMLElement>(null);
  const leaving = useRef<number | undefined>(undefined);
  /* A mouse that leaves the button and the panel closes it after a short grace, so crossing the gap between
     them does not. Touch and pen keep the click-to-close behaviour. */
  const onLeave = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse" || !open) return;
    leaving.current = window.setTimeout(() => setOpenAt(null), 250);
  };
  const onEnter = () => window.clearTimeout(leaving.current);
  useEffect(() => () => window.clearTimeout(leaving.current), []);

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

  /* The page's own town, so "Find a stay" opens its stays. */
  const here = regions.flatMap((r) => r.towns).find((t) => path.split("/").includes(t.id));
  const stays = here ? staysIn(here.id) : /\/(bc|vancouver-island)$/.test(path) ? staysIn(path.split("/").pop()!) : STAYS_URL;
  const destActive = active === route.destinationsHub();
  const [lead, ...rest] = regions;
  /* Herm's order (D-32), then the one primary button of every screen (D-50). There is no search. */
  const links = [
    { label: "Experiences", href: route.experiences("bc") },
    { label: "Itineraries", href: route.itineraries() },
    { label: "Travel guides", href: route.guidesHub() },
  ];
  return (
    <header ref={shell} className={barShell}>
      <div className={barRow}>
        <Link href={route.home()} className="-m-2 inline-flex shrink-0 items-center rounded-control p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- an SVG lockup, drawn at its own size */}
          <img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/logo/arctrips-lockup-deep-sea.svg`} alt="ArcTrips" width={713} height={116} className="h-6 w-auto sm:h-7 md:h-8" />
        </Link>
        <nav aria-label="Main" className="hidden @5xl:block">
          <ul className="flex items-center gap-1">
            <li onPointerLeave={onLeave} onPointerEnter={onEnter}>
              <button ref={button} type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpenAt(open ? null : path)} className={`${navLink} ${destActive || open ? navCurrent : navRest}`}>
                Destinations
                <ChevronDown aria-hidden size={16} strokeWidth={2} className={`shrink-0 transition-transform duration-200 ease-out-expo ${open ? "rotate-180" : ""}`} />
              </button>
              <div id={panelId} hidden={!open} className="absolute inset-x-0 top-full border-y border-neutral-150 bg-paper shadow-raise">
                <div className="mx-auto flex w-full max-w-wrap flex-col gap-6 px-gutter py-6">
                  <div className="grid grid-cols-12 gap-x-10">
                    <section aria-labelledby={`${panelId}-${lead.id}`} className="col-span-8">
                      <RegionHead id={`${panelId}-${lead.id}`} region={lead} />
                      <ul className="grid grid-cols-3 gap-x-6">
                        {lead.towns.map((t) => (
                          <li key={t.href}>
                            <TownRow town={t} current={path === t.href} />
                          </li>
                        ))}
                      </ul>
                    </section>
                    <div className="col-span-4 flex flex-col gap-6">
                      {rest.map((r) => (
                        <section key={r.id} aria-labelledby={`${panelId}-${r.id}`}>
                          <RegionHead id={`${panelId}-${r.id}`} region={r} />
                          <ul className="grid grid-cols-2 gap-x-6">
                            {r.towns.map((t) => (
                              <li key={t.href}>
                                <TownRow town={t} current={path === t.href} />
                              </li>
                            ))}
                          </ul>
                        </section>
                      ))}
                    </div>
                  </div>
                  <section aria-label="Plan your trip" className="border-t border-neutral-150 pt-4">
                    <PlanList row />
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
          <ButtonLink href={stays} variant="primary" external className="min-h-11 py-2 max-sm:px-3" icon={<></>}>
            Find a stay
          </ButtonLink>
          <div className="@5xl:hidden">
            <MobileNav regions={regions} path={path} id={panelId} />
          </div>
        </div>
      </div>
    </header>
  );
}
