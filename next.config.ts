import type { NextConfig } from "next";
import { LEGACY } from "./scripts/lib/legacy-urls.mjs";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.3", "localhost"],

  /* Only for serving the site under a path on the tailnet; production leaves it unset. */
  basePath: process.env.PROTO_BASE_PATH || undefined,

  /**
   * The static site is retired (D-36): every page is now rendered from the records in app/(site), at the same
   * URL it had. Old /prototype/<file>.html links, and the rebuild's old /proto/rebuild prefix, go to the one URL.
   */
  async redirects() {
    return [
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
