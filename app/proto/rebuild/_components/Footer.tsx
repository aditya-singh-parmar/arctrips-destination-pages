import { SiteFooter } from "@arctrips/ui/navigation";
import { allTowns } from "../_lib/content";
import { STAYS_URL, href, route } from "../_lib/urls";

export default function Footer() {
  const featured = allTowns().slice(0, 6);
  return (
    <SiteFooter
      note="Guides to the towns of British Columbia, written by people who have stayed there, and the places to stay when you go."
      columns={[
        { heading: "Destinations", links: featured.map((t) => ({ label: t.name, href: href(route.destination(t)) })) },
        {
          heading: "Plan",
          links: [
            { label: "British Columbia", href: href(route.home()) },
            { label: "Travel guides", href: href(route.guidesHub()) },
            { label: "Itineraries", href: href(route.itineraries()) },
            { label: "Search", href: href(route.search()) },
          ],
        },
        { heading: "Book", links: [{ label: "ArcTrips Stays", href: STAYS_URL }] },
      ]}
      legal="ArcTrips. Destination guides for British Columbia."
    />
  );
}
