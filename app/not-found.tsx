import type { Metadata } from "next";
import { Compass } from "lucide-react";
import { EmptyState } from "../ds/components/Content";
import Footer from "./(site)/_components/Footer";
import Header from "./(site)/_components/Header";
import { navRegions } from "./(site)/_lib/navdata";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

/* A dead link never dead-ends: the header still works, and the way on is British Columbia. */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header regions={navRegions()} />
      <main id="main" className="flex-1 py-section">
        <EmptyState icon={Compass} level={1} heading="We could not find that page" body="The link may be out of date, or the page may not be published yet." action={{ label: "Discover British Columbia", href: "/destinations/canada/bc" }} />
      </main>
      <Footer />
    </div>
  );
}
