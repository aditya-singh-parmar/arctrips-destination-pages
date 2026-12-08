"use client";

import { Quote } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "../buttons-and-links";
import { Skeleton } from "../feedback-and-status";
import Link from "next/link";
import { formatMonth } from "../lib/format";
import type { Review } from "../lib/types";
import Avatar from "./Avatar";
import Card from "./Card";
import RatingStars from "./RatingStars";

export type ReviewCardProps = {
  review: Review;
  /** Adds the name of the listing in the footer. */
  showListing?: boolean;
  /** Makes the listing line a link to the stay. Needs showListing. */
  href?: string;
  /** Puts the author above the text, for a list of reviews on a listing page. The footer then holds only the listing line. */
  authorFirst?: boolean;
  /**
   * false drops the quote mark: the guest opens the card (a larger avatar, the name, then where they are from and the
   * month), the stars sit under them and the words follow. The listing line, when shown, closes the card.
   */
  mark?: boolean;
  state?: "loading" | "ready";
};

/** One guest review with author, date, rating and text. Long text collapses behind Show more. Client component. */
export default function ReviewCard({ review, showListing = false, href, authorFirst = false, mark = true, state = "ready" }: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const toggleRef = useRef<HTMLDivElement>(null);
  const showToggle = clamped || expanded;

  useEffect(() => {
    const el = bodyRef.current;
    if (!el || expanded) return;
    const measure = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, review.body, state]);

  // Button has no aria-expanded prop, so the state is set on its element here.
  useEffect(() => {
    toggleRef.current?.querySelector("button")?.setAttribute("aria-expanded", String(expanded));
  }, [expanded, showToggle]);

  if (state === "loading") {
    return (
      <Card>
        <div className="flex flex-col gap-4" aria-busy="true">
          <span className="sr-only">Loading review</span>
          <div className="flex items-center justify-between gap-4">
            <div className="size-6 shrink-0">
              <Skeleton shape="circle" height={6} />
            </div>
            <div className="w-1/3">
              <Skeleton />
            </div>
          </div>
          <Skeleton lines={4} />
          <div className="flex items-center gap-3">
            <div className="size-8 shrink-0">
              <Skeleton shape="circle" height={8} />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton width="1/3" />
              <Skeleton width="1/2" />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  const author = (
    <div className="flex items-center gap-3">
      <Avatar name={review.author} size="md" />
      <div className="flex min-w-0 flex-col">
        <p className="text-control font-medium text-neutral-900">{`${review.author} \u00b7 ${formatMonth(review.date)}`}</p>
        <p className="text-control text-neutral-600">{review.place}</p>
      </div>
    </div>
  );
  const listing = showListing ? (
    href ? (
      <Link href={href} className="inline-flex min-h-tap items-center rounded-control text-control text-neutral-600 underline-offset-4 transition-colors duration-150 ease-arc hover:text-neutral-900 hover:underline focus-visible:text-neutral-900 focus-visible:underline">
        {review.listingTitle}
      </Link>
    ) : (
      <p className="text-control text-neutral-600">{review.listingTitle}</p>
    )
  ) : null;

  if (!mark) {
    return (
      <Card className="h-full">
        <figure className="flex h-full flex-col gap-4">
          <figcaption className="flex items-center gap-3">
            <Avatar name={review.author} size="lg" />
            <div className="flex min-w-0 flex-col">
              <p className="text-body font-semibold text-neutral-900">{review.author}</p>
              <p className="text-control text-neutral-600">{`${review.place} \u00b7 ${formatMonth(review.date)}`}</p>
            </div>
          </figcaption>
          <RatingStars value={review.rating} />
          <blockquote className="max-w-measure flex-1">
            <p ref={bodyRef} className={`text-body text-neutral-900 ${expanded ? "" : "line-clamp-6"}`}>
              {review.body}
            </p>
          </blockquote>
          {showToggle ? (
            <div ref={toggleRef} className="-mt-2 flex">
              <Button variant="ghost" size="sm" onClick={() => setExpanded((v) => !v)}>
                {expanded ? "Show less" : "Show more"}
              </Button>
            </div>
          ) : null}
          {listing ? <div className="border-t border-neutral-150 pt-4">{listing}</div> : null}
        </figure>
      </Card>
    );
  }

  return (
    <Card>
      <figure className="flex flex-col gap-4">
        {authorFirst ? <figcaption>{author}</figcaption> : null}
        <div className="flex items-center justify-between gap-4">
          <Quote aria-hidden="true" size={24} strokeWidth={2} className="shrink-0 rotate-180 text-azure-600" />
          <RatingStars value={review.rating} />
        </div>
        <blockquote className="max-w-measure">
          <p ref={bodyRef} className={`text-body text-neutral-900 ${expanded ? "" : "line-clamp-6"}`}>
            {review.body}
          </p>
        </blockquote>
        {showToggle ? (
          <div ref={toggleRef} className="-mt-2 flex">
            <Button variant="ghost" size="sm" onClick={() => setExpanded((v) => !v)}>
              {expanded ? "Show less" : "Show more"}
            </Button>
          </div>
        ) : null}
        {authorFirst ? (
          listing ? <div className="border-t border-neutral-150 pt-4">{listing}</div> : null
        ) : (
          <figcaption className="flex flex-col gap-2 border-t border-neutral-150 pt-4">
            {author}
            {listing}
          </figcaption>
        )}
      </figure>
    </Card>
  );
}
