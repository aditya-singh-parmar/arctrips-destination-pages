import type { Metadata } from "next";
import type { ReactNode } from "react";
import { inter } from "../../../ds/font";
import { SkipLink } from "../../../ds/components/Navigation";
import "../../../ds/styles.css";
import Footer from "./_components/Footer";
import Header from "./_components/Header";
import { navRegions } from "./_lib/navdata";

export const metadata: Metadata = {
  title: { template: "%s | ArcTrips rebuild prototype", default: "ArcTrips rebuild prototype" },
  robots: { index: false, follow: false },
};

/* The rebuild on the one design system (ds/, D-33): its stylesheet and its font, nothing else. */
export default function ProtoLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${inter.variable} ${inter.className} flex min-h-dvh flex-col bg-paper text-body text-neutral-800`}>
      <SkipLink />
      <Header regions={navRegions()} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
