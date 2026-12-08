import type { Metadata } from "next";
import type { ReactNode } from "react";
import { inter } from "../ds/font";
import { SITE_ORIGIN } from "./(site)/_lib/urls";
import "../ds/styles.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { template: "%s | ArcTrips", default: "Discover British Columbia | ArcTrips" },
  description: "Destinations, things to do, itineraries and travel guides for British Columbia, with places to stay on ArcTrips Stays.",
};

/* One site, one design system (ds/, D-33, D-36): its font and its stylesheet, nothing else. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${inter.className} bg-paper text-body text-neutral-800`}>{children}</body>
    </html>
  );
}
