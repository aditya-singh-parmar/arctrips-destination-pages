import type { ReactNode } from "react";
import { SkipLink } from "../../ds/components/Navigation";
import { OPENING_SCRIPT } from "../../ds/explore/openingScript";
import Footer from "./_components/Footer";
import Header from "./_components/Header";
import { navRegions } from "./_lib/navdata";

/* The site shell: skip link, the destinations header (D-29), the page, Hermelie's footer (D-32). */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <script dangerouslySetInnerHTML={{ __html: OPENING_SCRIPT }} />
      <SkipLink />
      <Header regions={navRegions()} />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
