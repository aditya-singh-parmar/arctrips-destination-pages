import { route } from "../../_lib/urls";

/* The experience pages: the province and island things-to-do lists, and the three activities with their own section. */
const EXPERIENCE = /^\/(?:destinations\/canada\/bc(?:\/vancouver-island)?\/things-to-do(?:\/|$)|(?:whale-watching|kayaking|fishing)\/canada\/bc(?:\/vancouver-island)?$)/;

/** Which line 1 link a page sits under. A town, region or area page sits under Destinations; the home page under none. */
export function sectionOf(path: string): string {
  if (path === "/" || path === route.home()) return "";
  if (EXPERIENCE.test(path)) return route.experiences("bc");
  if (path.includes("/itineraries")) return route.itineraries();
  if (path.startsWith("/travel-guides") || path.startsWith("/blog") || path.startsWith("/fishing/blog")) return route.guidesHub();
  if (path.startsWith("/search")) return "";
  return route.destinationsHub();
}

export const barRow = "mx-auto flex h-header w-full max-w-wrap items-center justify-between gap-4 px-gutter md:gap-6";
export const barShell = "@container sticky top-0 z-40 border-b border-neutral-150 bg-paper/95 backdrop-blur-md";
