"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { Button } from "@arctrips/ui/buttons-and-links";
import { Logo } from "@arctrips/ui/foundations";
import { MobileMenu } from "@arctrips/ui/navigation";
import { DropdownMenu, type DropdownItem, type DropdownTriggerProps } from "@arctrips/ui/overlays";
import type { TownMenu } from "../../_lib/navdata";
import { href, route } from "../../_lib/urls";
import { NAV, barRow, barShell, linkBase, linkCurrent, linkRest } from "./shared";

/* Option B. Inside a town the one sticky row is the town's menu: the town, Things to do, Plan your trip, Where to stay.
   The rest of the site sits behind Explore. Outside a town the page keeps the global header. */

function Trigger({ label, current, ...p }: DropdownTriggerProps & { label: string; current: boolean }) {
  return (
    <button type="button" {...p} className={`${linkBase} ${current ? linkCurrent : linkRest}`}>
      {label}
      <ChevronDown aria-hidden size={16} strokeWidth={2} className="shrink-0" />
    </button>
  );
}

const links = (items: { label: string; href: string }[]): DropdownItem[] => items.map((i) => ({ type: "link", label: i.label, href: i.href }));

export default function TownHeader({ town, path }: { town: TownMenu; path: string }) {
  const ttd = town.thingsToDo;
  const plan = town.plan;
  const inOverview = town.overview.includes(path);
  const inTtd = !!ttd && (path === ttd.href || ttd.items.some((i) => i.href === path));
  const inPlan = !!plan && plan.items.some((i) => i.href === path);
  const townItems = [
    { label: "Overview", href: town.href },
    ...(ttd ? [{ label: "Things to do", href: ttd.href }] : []),
    ...(plan ? plan.items.filter((i) => !i.href.includes("#")) : []),
    { label: "Where to stay", href: town.stays },
  ];
  return (
    <header className={barShell}>
      <div className={barRow}>
        <div className="flex min-w-0 items-center gap-header-gap">
          <Link href={href(route.home())} aria-label="ArcTrips home" className="inline-flex min-h-tap shrink-0 items-center rounded-full">
            <Logo size="md" decorative />
          </Link>
          <nav aria-label={town.name} className="hidden items-center gap-1 border-l border-neutral-150 pl-4 @6xl:flex">
            <Link href={town.href} aria-current={inOverview ? "page" : undefined} className={`${linkBase} font-semibold ${inOverview ? linkCurrent : "text-navy hover:bg-neutral-50"}`}>
              {town.name}
            </Link>
            {ttd ? (
              <DropdownMenu
                label={`Things to do in ${town.name}`}
                items={[{ type: "link", label: "All things to do", href: ttd.href }, { type: "separator" }, ...links(ttd.items)]}
                renderTrigger={(p) => <Trigger {...p} label="Things to do" current={inTtd} />}
              />
            ) : null}
            {plan ? <DropdownMenu label={`Plan a trip to ${town.name}`} items={links(plan.items)} renderTrigger={(p) => <Trigger {...p} label="Plan your trip" current={inPlan} />} /> : null}
            <a href={town.stays} className={`${linkBase} ${linkRest}`}>
              Where to stay
            </a>
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden @6xl:block">
            <DropdownMenu label="Explore ArcTrips" align="end" items={links(NAV)} renderTrigger={(p) => <Trigger {...p} label="Explore" current={false} />} />
          </div>
          <Button href={href(route.search())} variant="outline" iconStart={Search} ariaLabel="Search destinations, guides and itineraries">
            <span className="hidden sm:inline">Search</span>
          </Button>
          <div className="@6xl:hidden">
            <MobileMenu
              label={town.name}
              activeHref={path}
              groups={[
                { label: town.name, items: townItems },
                ...(ttd && ttd.items.length ? [{ label: "Things to do", items: ttd.items }] : []),
                { label: "Explore ArcTrips", items: NAV },
              ]}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
