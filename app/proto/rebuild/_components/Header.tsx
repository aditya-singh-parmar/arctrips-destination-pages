"use client";

import { Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@arctrips/ui/buttons-and-links";
import { MobileMenu, SiteHeader } from "@arctrips/ui/navigation";
import type { NavData } from "../_lib/navdata";
import { href, route } from "../_lib/urls";
import PanelHeader from "./nav/PanelHeader";
import TownHeader from "./nav/TownHeader";
import { NAV, sectionOf, townOf } from "./nav/shared";

/* Line 1 of the navigation. Each option under review renders here; proto.css shows the picked one. */
export default function Header({ data }: { data: NavData }) {
  const path = usePathname() ?? "";
  const active = sectionOf(path);
  const town = townOf(path, data.towns);
  return (
    <>
      <div className="nav-v" data-v={town ? "current a" : "current a b"}>
        <SiteHeader
          homeHref={href(route.home())}
          nav={NAV}
          activeHref={active}
          actions={
            <Button href={href(route.search())} variant="outline" iconStart={Search} ariaLabel="Search destinations, guides and itineraries">
              <span className="hidden sm:inline">Search</span>
            </Button>
          }
          mobileMenu={<MobileMenu groups={[{ label: "Explore", items: NAV }]} activeHref={active} />}
        />
      </div>
      {town ? (
        <div className="nav-v" data-v="b">
          <TownHeader town={town} path={path} />
        </div>
      ) : null}
      <div className="nav-v" data-v="c">
        <PanelHeader regions={data.regions} path={path} active={active} />
      </div>
    </>
  );
}
