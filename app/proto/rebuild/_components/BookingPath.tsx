import { Button } from "@arctrips/ui/buttons-and-links";
import { CtaBand } from "@arctrips/ui/marketing-sections";
import { Section } from "@arctrips/ui/layout-and-surfaces";
import type { Activity, Destination } from "../_lib/model";
import { SISTER_BRAND_URL, staysIn } from "../_lib/urls";
import ComingSoonSignup from "./ComingSoonSignup";

/* Every page has a way forward (repo rule 5, D-9, D-22). The activity record decides which. */
export default function BookingPath({ town, activity }: { town: Destination; activity?: Activity }) {
  if (activity?.booking === "coming-soon") {
    const what = activity.name.toLowerCase();
    return (
      <>
        <ComingSoonSignup
          heading={`Book ${what} in ${town.name} with ArcTrips, soon`}
          lede={`We list an operator only after we have been out with them. Leave your email and we will tell you when ${what} in ${town.name} opens. Places to stay are open now.`}
        />
        <Section spacing="strip">
          <div className="flex justify-start">
            <Button href={staysIn(town.id)} variant="secondary">
              {`See stays in ${town.name}`}
            </Button>
          </div>
        </Section>
      </>
    );
  }
  if (activity?.booking === "sister-brand") {
    return (
      <Section>
        <CtaBand
          heading={`Fishing charters from ${town.name}`}
          lede="Guided fishing charters are booked through ArcTrips Fishing, our sister site."
          actions={
            <>
              <Button href={SISTER_BRAND_URL} variant="onNavy">
                Book a charter
              </Button>
              <Button href={staysIn(town.id)} variant="onNavy">
                {`Stays in ${town.name}`}
              </Button>
            </>
          }
        />
      </Section>
    );
  }
  return (
    <Section>
      <CtaBand
        heading={`Stay in ${town.name}`}
        lede="Cabins, suites and houses we have checked ourselves, with the price for your dates before you book."
        photo={town.hero}
        actions={
          <Button href={staysIn(town.id)} variant="onNavy" size="lg">
            {`Find a stay in ${town.name}`}
          </Button>
        }
      />
    </Section>
  );
}
