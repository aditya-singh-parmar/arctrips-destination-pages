import type { MetadataRoute } from "next";
import { pages } from "./(site)/_lib/pages";
import { SITE_ORIGIN } from "./(site)/_lib/urls";

/* Every page of the site, from the records (D-36). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [...pages().keys()].sort().map((path) => ({ url: `${SITE_ORIGIN}${path}` }));
}
