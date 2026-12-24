/* What the header needs to know about the tree, computed once on the server and handed to the client
   header. Every href comes from route(); nothing here is typed by hand. */
import { regions, townsIn } from "./content";
import { route } from "./urls";

export type TownLink = { id: string; label: string; href: string; thumb?: string };

export type RegionMenu = { id: string; name: string; href: string; towns: TownLink[] };

/** A 96px square of the town's hero: Cloudinary crops on request, local heroes have a resized copy beside them (thumb-<file>). */
function thumb(src?: string): string | undefined {
  if (!src) return undefined;
  if (src.includes("res.cloudinary.com")) return src.replace(/w_\d+,h_\d+/, "w_96,h_96");
  return src.replace(/\/([^/]+)$/, "/thumb-$1");
}

export function navRegions(): RegionMenu[] {
  return regions().map((r) => ({
    id: r.id,
    name: r.name,
    href: route.destination(r),
    towns: townsIn(r.id).map((t) => ({ id: t.id, label: t.name, href: route.destination(t), thumb: thumb(t.hero?.src) })),
  }));
}
