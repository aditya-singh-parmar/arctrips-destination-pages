import { ArrowLink, ButtonLink } from "../../../ds/components/Button";
import { StayBand } from "../../../ds/components/Content";
import { EmailCapture } from "../../../ds/components/EmailCapture";
import { Section, SectionHeader } from "../../../ds/components/Section";
import type { Photo } from "../../../ds/cx";
import { activityById } from "../_lib/catalog";
import type { Destination, Town } from "../_lib/model";
import { SISTER_BRAND_URL, route, staysIn } from "../_lib/urls";

/* Every page has a way forward (D-9, D-22, D-50): stays open ArcTrips Stays, fishing the sister brand, whale and bear
   watching take an email until tours can be booked. Herm: at the top, midway and at the end of a page. */

type Action = { label: string; href: string; external?: boolean };

const has = (t: Town, id: string) => t.activities.some((a) => a.activity === id);
export const stay = (t: Destination, label = "Book a stay"): Action => ({ label, href: staysIn(t.id), external: true });
export const charter: Action = { label: "Find a fishing charter", href: SISTER_BRAND_URL, external: true };

/** "Stay in Tofino", "Stay on Vancouver Island", "Stay in the Okanagan". */
export const placeName = (name: string) => (/^(Okanagan|Kootenay Rockies|Comox Valley|Cowichan Valley)/.test(name) ? `the ${name}` : name);
export const inPlace = (name: string) => `${/Vancouver Island|Mainland/.test(name) ? "on" : "in"} ${placeName(name).replace(/^The /, "the ")}`;
export const stayAt = (name: string) => `Stay ${inPlace(name)}`;

/** The buttons under a town's name. The west coast towns, where people come to go out on the water, get all four. */
export function townActions(t: Town): Action[] {
  const L: Action[] = [stay(t)];
  if (t.activities.length) L.push({ label: "Things to do", href: route.thingsToDo(t.id) });
  if (t.id === "tofino" || t.id === "ucluelet") {
    if (has(t, "whale-watching")) L.push({ label: "Book whale watching", href: `${route.activity(t.id, "whale-watching")}#book` });
    if (has(t, "fishing")) L.push({ label: "Book a fishing trip", href: SISTER_BRAND_URL, external: true });
  }
  return L;
}

/** All secondary: the one primary button of the screen is the header's "Find a stay". */
export function Actions({ items, className = "" }: { items: Action[]; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2.5 ${className}`}>
      {items.map((a) => (
        <ButtonLink key={a.label} href={a.href} external={a.external}>
          {a.label}
        </ButtonLink>
      ))}
    </div>
  );
}

/** The stay strip midway through a page. */
export function StayStrip({ town }: { town: Pick<Destination, "id" | "name"> }) {
  return (
    <aside className="lm-strip on-dark">
      <p>
        <b className="block font-semibold text-paper">{stayAt(town.name)}</b>
        Cabins, suites and houses we have checked ourselves.
      </p>
      <ButtonLink href={staysIn(town.id)} variant="inverse" external>
        See the stays
      </ButtonLink>
    </aside>
  );
}

/** Tours we cannot book yet: one email when they open. */
export function Soon({ what, where }: { what: string; where: string }) {
  return (
    <Section id="book" ground="sunken">
      <div className="mx-auto flex max-w-[720px] flex-col gap-8">
        <SectionHeader align="start" heading={`Book ${what} in ${where} with ArcTrips, soon`} lede={`We list an operator only after we have been out with them. Leave your email and we will tell you when ${what} in ${where} opens.`} />
        <EmailCapture label="Email address" hint="One email when tours open. Nothing else." success="We will email you once when tours can be booked here." />
      </div>
    </Section>
  );
}

/** The end of a town, activity or guide page. */
export function BookingPath({ town, activity, photo }: { town: Destination; activity?: string; photo?: Photo }) {
  const a = activity ? activityById.get(activity) : undefined;
  return (
    <>
      {a?.booking === "coming-soon" ? <Soon what={a.name.toLowerCase()} where={town.name} /> : null}
      <StayBand
        heading={stayAt(town.name)}
        lede="Cabins, suites and houses we have checked ourselves, with the price for your dates before you book."
        photo={photo ?? town.hero}
        href={staysIn(town.id)}
        cta={`Find a stay ${inPlace(town.name)}`}
        extra={
          a?.booking === "sister-brand" ? (
            <ArrowLink href={SISTER_BRAND_URL} tone="paper">
              Book a fishing charter
            </ArrowLink>
          ) : undefined
        }
      />
    </>
  );
}
