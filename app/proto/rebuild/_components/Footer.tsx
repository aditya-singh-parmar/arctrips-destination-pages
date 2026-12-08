import { Footer as SiteFooter } from "../../../../ds/components/Content";
import { getDestination, getTown } from "../_lib/content";
import { STAYS_URL, href, route } from "../_lib/urls";

/* Hermelie's footer (2026-12-04, D-32): her note, her three columns. About, Contact and Privacy live on the
   ArcTrips site: its About page, its guest help center and its privacy policy. */
const ARCTRIPS = "https://arctrips.com";

export default function Footer() {
  const d = (id: string) => href(route.destination(getDestination(id)!));
  return (
    <SiteFooter
      home={href(route.home())}
      note="Discover British Columbia, one destination at a time."
      columns={[
        {
          heading: "Destinations",
          links: [
            { label: "Vancouver Island", href: d("vancouver-island") },
            { label: "Vancouver", href: d("vancouver") },
            { label: "Whistler", href: d("whistler") },
            { label: "Okanagan", href: href(route.destination(getTown("okanagan")!)) },
            { label: "Kootenay Rockies", href: d("kootenay-rockies") },
          ],
        },
        {
          heading: "Explore BC",
          links: [
            { label: "Experiences", href: href(route.experiences("bc")) },
            { label: "Itineraries", href: href(route.itineraries()) },
            { label: "Travel Guides", href: href(route.guidesHub()) },
            { label: "Seasonal Guides", href: `${href(route.home())}#seasons` },
          ],
        },
        {
          heading: "ArcTrips",
          links: [
            { label: "About Us", href: `${ARCTRIPS}/about`, external: true },
            { label: "Contact Us", href: `${ARCTRIPS}/help/guest`, external: true },
            { label: "ArcTrips Stays", href: STAYS_URL, external: true },
            { label: "Privacy Policy", href: `${ARCTRIPS}/policies/privacy-policy`, external: true },
          ],
        },
      ]}
    />
  );
}
