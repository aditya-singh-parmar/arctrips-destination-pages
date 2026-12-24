import type { NextConfig } from "next";
import { LEGACY } from "./scripts/lib/legacy-urls.mjs";

const BC = "/destinations/canada/bc", ISLAND = `${BC}/vancouver-island`;
/* Pages the living map site no longer has (D-50), each to the page that took over its content. */
const MOVED: Record<string, string> = {
  "/search": "/destinations",
  [`${BC}/tofino/things-to-do/restaurants`]: "/travel-guides/canada/bc/tofino/best-restaurants-in-tofino",
  [`${BC}/ucluelet/things-to-do/restaurants`]: "/travel-guides/canada/bc/ucluelet/best-restaurants-in-ucluelet",
  [`${BC}/victoria/things-to-do/sights-and-culture`]: `${BC}/victoria/things-to-do/landmarks`,
  [`${BC}/saanich-oak-bay/things-to-do/restaurants`]: `${BC}/saanich-oak-bay`,
  ...Object.fromEntries(["north-vancouver-island", "north-central-vancouver-island", "central-vancouver-island", "west-coast", "south-vancouver-island", "cowichan-valley"].map((r) => [`${ISLAND}/${r}`, ISLAND])),
  "/travel-guides/canada/bc/vancouver-island/best-places-for-whale-watching-on-vancouver-island": "/whale-watching/canada/bc/vancouver-island",
  "/travel-guides/canada/bc/vancouver-island/storm-watching-on-vancouver-island": `${ISLAND}/things-to-do/storm-watching`,
};

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.3", "localhost"],

  /* The month a page opens on until the browser sets the reader's own (ds/explore/Opening.tsx). */
  env: { NEXT_PUBLIC_BUILD_MONTH: String(new Date().getMonth() + 1) },

  /* Only for serving the site under a path on the tailnet; production leaves it unset. */
  basePath: process.env.PROTO_BASE_PATH || undefined,

  /**
   * The static site is retired (D-36): every page is now rendered from the records in app/(site), at the same
   * URL it had. Old /prototype/<file>.html links, and the rebuild's old /proto/rebuild prefix, go to the one URL.
   */
  async redirects() {
    return [
      ...Object.entries(MOVED).map(([source, destination]) => ({ source, destination, permanent: true })),
      ...Object.entries(LEGACY as Record<string, string>).map(([file, route]) => ({ source: `/prototype/${file}`, destination: route, permanent: true })),
      { source: "/proto/rebuild", destination: "/destinations/canada/bc", permanent: true },
      { source: "/proto/rebuild/:path*", destination: "/:path*", permanent: true },
    ];
  },

  images: {
    // Cloudinary already applies f_auto/q_auto/resize/dpr, so Next's optimizer
    // is redundant here and only adds a slow re-optimization pass. Serve the
    // Cloudinary URLs directly for crisp, fast loads on dev and prod.
    unoptimized: true,
    qualities: [75, 82, 85, 88],
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/du9doarye/**" },
      // Fallback placeholder source (placehold.net) for slots without real imagery yet.
      { protocol: "https", hostname: "placehold.net" },
    ],
  },
};

export default nextConfig;
