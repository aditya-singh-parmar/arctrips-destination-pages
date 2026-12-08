"use client";

import { Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@arctrips/ui/buttons-and-links";
import { MobileMenu, SiteHeader, type NavItem } from "@arctrips/ui/navigation";
import { STAYS_URL, href, route } from "../_lib/urls";

/* Line 1 of the navigation (docs/rebuild.md section 5): fixed, the same on every page. */
const NAV: NavItem[] = [
  { label: "Destinations", href: href(route.destinationsHub()) },
  { label: "Travel guides", href: href(route.guidesHub()) },
  { label: "Itineraries", href: href(route.itineraries()) },
  { label: "Stays", href: STAYS_URL },
];

/* A town, region or area page sits under Destinations even though its URL starts with /destinations/canada. */
function section(path: string): string {
  if (path.includes("/itineraries")) return href(route.itineraries());
  if (path.startsWith(href("/travel-guides")) || path.startsWith(href("/blog")) || path.startsWith(href("/fishing/blog"))) return href(route.guidesHub());
  if (path.startsWith(href("/search"))) return "";
  return href(route.destinationsHub());
}

export default function Header() {
  const path = usePathname() ?? "";
  const active = section(path);
  return (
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
  );
}
