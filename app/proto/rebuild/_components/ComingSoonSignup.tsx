"use client";

import { NewsletterSignup } from "@arctrips/ui/marketing-sections";

/* The prototype records nothing: the call resolves after a short wait so the loading and success states show.
   The rebuild posts to the shared ArcTrips waitlist. */
export default function ComingSoonSignup({ heading, lede }: { heading: string; lede: string }) {
  return (
    <NewsletterSignup
      heading={heading}
      lede={lede}
      ground="sunken"
      onSubscribe={() => new Promise((resolve) => setTimeout(resolve, 700))}
      note="One email when tours open. Nothing else."
      successBody="We will email you once when tours can be booked here."
    />
  );
}
