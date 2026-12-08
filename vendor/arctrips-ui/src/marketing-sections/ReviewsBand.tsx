import { useId } from "react";
import { RatingStars, ReviewCard } from "../data-display";
import { TextLink } from "../buttons-and-links";
import { Badge } from "../feedback-and-status";
import { Section, Stack } from "../layout-and-surfaces";
import { SectionIntro } from "../typography";
import type { Review } from "../lib/types";

export type ReviewsBandItem = {
  review: Review;
  /** What the guest came for, shown as chips under the card. */
  tags?: readonly string[];
  /** Where the reviewed listing lives. Adds a link under the card. */
  href?: string;
};

export type ReviewsBandProps = {
  heading: string;
  lede?: string;
  /** Three reviews fill the row. */
  items: readonly ReviewsBandItem[];
  /** The average and the count, shown as stars under the lede. */
  summary?: { value: number; count: number };
  ground?: "paper" | "sunken";
  /** The link text under a review that has an href. */
  linkLabel?: string;
  /** false draws each review without the quote mark, the guest first (ReviewCard mark). */
  mark?: boolean;
};

/**
 * A row of three guest reviews with an aggregate rating: each is a ReviewCard
 * with chips for what the guest came for and an optional link to the listing.
 * No quote band, no pull quote. Server component.
 */
export default function ReviewsBand({ heading, lede, items, summary, ground = "sunken", linkLabel = "See the listing", mark = true }: ReviewsBandProps) {
  const id = useId();
  return (
    <Section ground={ground} labelledBy={id}>
      <div className="@container">
        <Stack gap={12}>
          <div className="flex flex-col gap-4">
            <SectionIntro heading={heading} lede={lede} id={id} />
            {summary ? <RatingStars value={summary.value} count={summary.count} /> : null}
          </div>
          <ul className={`grid grid-cols-1 gap-6 @3xl:grid-cols-3 ${mark ? "items-start" : "items-stretch"}`}>
            {items.map(({ review, tags, href }) => (
              <li key={review.id} className={`flex min-w-0 flex-col gap-3 ${mark ? "" : "*:first:flex-1"}`}>
                <ReviewCard review={review} showListing mark={mark} />
                {tags && tags.length > 0 ? (
                  <ul aria-label="What this guest came for" className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <li key={tag}>
                        <Badge tone="ocean">{tag}</Badge>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {href ? (
                  <div className="flex min-h-tap items-center">
                    <TextLink href={href} standalone>{linkLabel}</TextLink>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </Stack>
      </div>
    </Section>
  );
}
