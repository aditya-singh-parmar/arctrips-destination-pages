import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SkipLink } from "@arctrips/ui/buttons-and-links";
import Footer from "./_components/Footer";
import Header from "./_components/Header";
import OptionSwitcher from "./_components/nav/OptionSwitcher";
import { PICK_SCRIPT } from "./_components/nav/options";
import { navData } from "./_lib/navdata";
import "./proto.css";

export const metadata: Metadata = {
  title: { template: "%s | ArcTrips rebuild prototype", default: "ArcTrips rebuild prototype" },
  robots: { index: false, follow: false },
};

export default function ProtoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper font-sans text-body text-neutral-800 antialiased">
      <script dangerouslySetInnerHTML={{ __html: PICK_SCRIPT }} />
      <SkipLink />
      <Header data={navData()} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <OptionSwitcher />
    </div>
  );
}
