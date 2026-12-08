import Image from "next/image";
import { Quote } from "lucide-react";
import { useId } from "react";
import { RatingStars } from "../data-display";
import { Section } from "../layout-and-surfaces";
import { formatDateLong } from "../lib/format";
import type { Photo, Review } from "../lib/types";

export type TestimonialProps = {
  review: Review;
  ground?: "paper" | "sunken";
  /** A photograph of what the guest booked. It sits beside the quote, or above it on a phone. Leave it out for a quote on its own. */
  photo?: Photo;
};

/** "14 June 2026" becomes "June 2026". */
function monthAndYear(iso: string): string {
  return formatDateLong(iso).replace(/^\d+ /, "");
}

/**
 * One guest's words, with a small azure mark above, navy text and the source
 * underneath: the name in weight 600, then the place and what they booked in
 * neutral 600. No rule, no indent. With a photograph of the listing beside it,
 * the quote reads as proof of a real place. Server component.
 */
export default function Testimonial({ review, ground = "paper", photo }: TestimonialProps) {
  const id = useId();
  const figure = (
    <figure className="flex min-w-0 flex-col gap-8">
      <div className="flex flex-col gap-4">
        <Quote size={24} strokeWidth={2} aria-hidden="true" focusable="false" className="rotate-180 text-azure-600" />
        <blockquote>
          <p className="max-w-measure text-panel font-semibold text-pretty text-neutral-900">
            {review.body}
            <Quote size={20} strokeWidth={2} aria-hidden="true" focusable="false" className="ml-1 inline-block align-text-top text-azure-600" />
          </p>
        </blockquote>
      </div>
      <figcaption className="flex flex-col gap-3">
        <span className="flex flex-col gap-1">
          <cite className="text-control font-semibold not-italic text-neutral-900">{review.author}</cite>
          <span className="text-control font-normal text-neutral-600">
            {review.place}, booked {review.listingTitle}, {monthAndYear(review.date)}
          </span>
        </span>
        <RatingStars value={review.rating} />
      </figcaption>
    </figure>
  );

  return (
    <Section ground={ground} labelledBy={id}>
      <h2 id={id} className="sr-only">
        Guest review
      </h2>
      <div className="@container">
        {photo ? (
          <div className="grid grid-cols-1 items-center gap-8 @4xl:grid-cols-2 @4xl:gap-12">
            <div className="relative aspect-4/3 overflow-hidden rounded-card shadow-media">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
            {figure}
          </div>
        ) : (
          <div className="max-w-3xl">{figure}</div>
        )}
      </div>
    </Section>
  );
}
