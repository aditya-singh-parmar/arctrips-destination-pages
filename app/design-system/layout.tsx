import type { Metadata } from "next";
import type { ReactNode } from "react";
import { inter } from "../../ds/font";
import "../../ds/styles.css";

export const metadata: Metadata = {
  title: { absolute: "Design system | ArcTrips Destinations" },
  description: "The one design system for the ArcTrips destination pages: colour, type, components, the island map and the page sections they make.",
  robots: { index: false, follow: false },
};

/* The design system's own shell: its stylesheet and its font only. Nothing from @arctrips/ui. */
export default function DesignSystemLayout({ children }: { children: ReactNode }) {
  return <div className={`${inter.variable} ${inter.className} min-h-dvh bg-paper text-body text-neutral-800`}>{children}</div>;
}
