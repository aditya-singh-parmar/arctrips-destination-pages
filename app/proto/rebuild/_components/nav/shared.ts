import { href, route } from "../../_lib/urls";

/* The experience pages: the province and island things-to-do lists, and the three activities with their own section. */
const EXPERIENCE = /^\/(?:destinations\/canada\/bc(?:\/vancouver-island)?\/things-to-do(?:\/|$)|(?:whale-watching|kayaking|fishing)\/canada\/bc(?:\/vancouver-island)?$)/;

/** Which line 1 link a page sits under. A town, region or area page sits under Destinations. */
export function sectionOf(path: string): string {
  if (EXPERIENCE.test(path.replace(href(""), "/").replace(/^\/\//, "/"))) return href(route.experiences("bc"));
  if (path.includes("/itineraries")) return href(route.itineraries());
  if (path.startsWith(href("/travel-guides")) || path.startsWith(href("/blog")) || path.startsWith(href("/fishing/blog"))) return href(route.guidesHub());
  if (path.startsWith(href("/search"))) return "";
  return href(route.destinationsHub());
}

export const barRow = "mx-auto flex h-header-bar w-full max-w-header-row items-center justify-between gap-4 px-header-x md:gap-6 md:px-header-md-x lg:px-header-lg-x";
export const barShell = "@container sticky top-0 z-40 border-b border-neutral-150 bg-paper/95 backdrop-blur-sm";
