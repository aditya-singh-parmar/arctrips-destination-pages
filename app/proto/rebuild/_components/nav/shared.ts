import type { NavItem } from "@arctrips/ui/navigation";
import type { TownMenu } from "../../_lib/navdata";
import { STAYS_URL, href, route } from "../../_lib/urls";

/* Line 1 links, the same in every option. */
export const NAV: NavItem[] = [
  { label: "Destinations", href: href(route.destinationsHub()) },
  { label: "Travel guides", href: href(route.guidesHub()) },
  { label: "Itineraries", href: href(route.itineraries()) },
  { label: "Stays", href: STAYS_URL },
];

/** Which line 1 link a page sits under. A town, region or area page sits under Destinations. */
export function sectionOf(path: string): string {
  if (path.includes("/itineraries")) return href(route.itineraries());
  if (path.startsWith(href("/travel-guides")) || path.startsWith(href("/blog")) || path.startsWith(href("/fishing/blog"))) return href(route.guidesHub());
  if (path.startsWith(href("/search"))) return "";
  return href(route.destinationsHub());
}

/** The town a page belongs to: the path segment after the province, looked up in the town records. */
export function townOf(path: string, towns: Record<string, TownMenu>): TownMenu | undefined {
  const parts = path.split("/");
  const at = parts.indexOf("bc");
  return at >= 0 ? towns[parts[at + 1]] : undefined;
}

/* The header link look, as in SiteHeader: 44px pills, azure at rest, azure tint when current. */
export const linkBase =
  "inline-flex min-h-tap items-center gap-1 rounded-full px-3 text-control font-medium whitespace-nowrap transition-colors duration-150 ease-arc outline-none focus-visible:ring-3 focus-visible:ring-azure-600/50";
export const linkRest = "text-azure-600 hover:bg-neutral-50 hover:text-azure-700 active:bg-azure-100";
export const linkCurrent = "bg-azure-100 text-azure-800";

export const barRow = "mx-auto flex h-header-bar w-full max-w-header-row items-center justify-between gap-4 px-header-x md:gap-6 md:px-header-md-x lg:px-header-lg-x";
export const barShell = "@container sticky top-0 z-40 border-b border-neutral-150 bg-paper/95 backdrop-blur-sm";
