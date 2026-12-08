import { ArrowLink, ButtonLink } from "../../../../ds/components/Button";
import { StayBand } from "../../../../ds/components/Content";
import { EmailCapture } from "../../../../ds/components/EmailCapture";
import { Section, SectionHeader } from "../../../../ds/components/Section";
import type { Activity, Destination } from "../_lib/model";
import { SISTER_BRAND_URL, staysIn } from "../_lib/urls";

/* Every page has a way forward (repo rule 5, D-9, D-22). The activity record decides which. */
export default function BookingPath({ town, activity }: { town: Destination; activity?: Activity }) {
  if (activity?.booking === "coming-soon") {
    const what = activity.name.toLowerCase();
    return (
      <>
        <Section ground="sunken">
          <div className="flex flex-col gap-8">
            <SectionHeader
              align="start"
              heading={`Book ${what} in ${town.name} with ArcTrips, soon`}
              lede={`We list an operator only after we have been out with them. Leave your email and we will tell you when ${what} in ${town.name} opens. Places to stay are open now.`}
            />
            <EmailCapture label="Email address" hint="One email when tours open. Nothing else." success="We will email you once when tours can be booked here." />
          </div>
        </Section>
        <Section>
          <div className="flex justify-start">
            <ButtonLink href={staysIn(town.id)} variant="secondary" external>
              {`See stays in ${town.name}`}
            </ButtonLink>
          </div>
        </Section>
      </>
    );
  }
  if (activity?.booking === "sister-brand") {
    return (
      <StayBand
        heading={`Fishing charters from ${town.name}`}
        lede="Guided fishing charters are booked through ArcTrips Fishing, our sister site."
        href={SISTER_BRAND_URL}
        cta="Book a charter"
        extra={
          <ArrowLink href={staysIn(town.id)} tone="paper">
            {`Stays in ${town.name}`}
          </ArrowLink>
        }
      />
    );
  }
  return (
    <StayBand
      heading={`Stay in ${town.name}`}
      lede="Cabins, suites and houses we have checked ourselves, with the price for your dates before you book."
      photo={town.hero}
      href={staysIn(town.id)}
      cta={`Find a stay in ${town.name}`}
    />
  );
}
