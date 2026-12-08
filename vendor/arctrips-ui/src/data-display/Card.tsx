import Image from "next/image";
import Link from "next/link";
import type { ElementType, ReactNode } from "react";
import { Skeleton } from "../feedback-and-status";
import type { Photo } from "../lib/types";

export type CardAspect = "4/3" | "3/2" | "16/9" | "3/4";
export type CardTone = "paper" | "ocean" | "brand" | "warning";

export type CardMedia = {
  photo: Photo;
  /** One or two more photos. With them the cover is a mosaic: the first photo takes two thirds, the others share the rest. */
  morePhotos?: readonly [Photo] | readonly [Photo, Photo];
  aspect?: CardAspect;
  /** The `sizes` attribute for next/image, for example "(min-width: 1024px) 320px, 100vw". */
  sizes: string;
  /** Sits on the photo at the top left, for example a Badge with tone onPhoto. */
  badge?: ReactNode;
};

export type CardProps = {
  /** flat rests on a 1px ring. lifted rests on shadow-lift and has no ring. */
  variant?: "flat" | "lifted";
  /** The ground. ocean, brand (azure) and warning are soft tints for a supportive panel, used sparingly. They never mark an action. */
  tone?: CardTone;
  padding?: "md" | "sm" | "none";
  media?: CardMedia;
  title?: string;
  titleLevel?: 2 | 3 | 4;
  /** One line under the title, in muted text. */
  description?: string;
  /** Sits at the right of the title row, for example a ghost Button or an IconButton. */
  action?: ReactNode;
  /** Makes the title a stretched link, so the whole card is one target. */
  href?: string;
  children?: ReactNode;
  /** A muted band under a hairline at the bottom. With href it stays clickable above the stretched link. */
  footer?: ReactNode;
  loading?: boolean;
  /** Placement only, for example a width in a flex row. */
  className?: string;
};

/** A flat card rests on a hairline ring. A tint has no ring: the ground is its edge. */
const toneClass: Record<CardTone, { ground: string; flat: string }> = {
  paper: { ground: "bg-paper", flat: "ring-1 ring-neutral-900/10" },
  ocean: { ground: "bg-ocean-100", flat: "" },
  brand: { ground: "bg-azure-100", flat: "" },
  warning: { ground: "bg-warning-100", flat: "" },
};

const paddingClass = { md: "p-4", sm: "p-3", none: "" } as const;
const gapClass = { md: "gap-4", sm: "gap-3", none: "gap-4" } as const;

const aspectClass: Record<CardAspect, string> = {
  "4/3": "aspect-4/3",
  "3/2": "aspect-3/2",
  "16/9": "aspect-16/9",
  "3/4": "aspect-3/4",
};

const linkCardClass =
  "group transition-shadow duration-300 ease-arc has-focus-visible:ring-2 has-focus-visible:ring-azure-600";

/** One elevation change per variant: a flat card takes shadow-lift on hover, a lifted card takes the deeper raise shadow. No movement. */
const linkHoverClass = {
  flat: "hover:shadow-lift",
  lifted: "hover:shadow-raise",
} as const;

const stretchedLink = "after:absolute after:inset-0 group-hover:underline underline-offset-4 focus-visible:outline-transparent";

const imageZoom = "object-cover transition-transform duration-300 ease-arc group-hover:scale-105";

function Cover({ media, aspect }: { media: CardMedia; aspect: CardAspect }) {
  const more = media.morePhotos ?? [];
  if (more.length === 0) {
    return (
      <div className={`relative w-full overflow-hidden ${aspectClass[aspect]}`}>
        <Image src={media.photo.src} alt={media.photo.alt} fill sizes={media.sizes} className={imageZoom} />
        {media.badge ? <div className="absolute top-3 left-3">{media.badge}</div> : null}
      </div>
    );
  }
  const side = more.length === 1 ? "row-span-2" : "";
  return (
    <div className={`relative grid w-full grid-cols-3 grid-rows-2 gap-1 overflow-hidden ${aspectClass[aspect]}`}>
      <div className="relative col-span-2 row-span-2 overflow-hidden">
        <Image src={media.photo.src} alt={media.photo.alt} fill sizes={media.sizes} className={imageZoom} />
      </div>
      {more.map((photo) => (
        <div key={photo.src} className={`relative overflow-hidden ${side}`}>
          <Image src={photo.src} alt={photo.alt} fill sizes={media.sizes} className={imageZoom} />
        </div>
      ))}
      {media.badge ? <div className="absolute top-3 left-3">{media.badge}</div> : null}
    </div>
  );
}

/** The base surface for a unit of content. Server component. */
export default function Card({
  variant = "flat",
  tone = "paper",
  padding = "md",
  media,
  title,
  titleLevel = 3,
  description,
  action,
  href,
  children,
  footer,
  loading = false,
  className,
}: CardProps) {
  const aspect = media?.aspect ?? "4/3";
  const frame = [
    "relative flex flex-col overflow-hidden rounded-card",
    toneClass[tone].ground,
    variant === "flat" ? toneClass[tone].flat : "shadow-lift",
    href && !loading ? `${linkCardClass} ${linkHoverClass[variant]}` : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const Title: ElementType = `h${titleLevel}`;

  if (loading) {
    return (
      <div className={frame} aria-busy="true">
        <span className="sr-only">Loading</span>
        {media ? <div aria-hidden="true" className={`${aspectClass[aspect]} w-full animate-shimmer bg-neutral-100`} /> : null}
        <div className={`flex flex-1 flex-col ${gapClass[padding]} ${paddingClass[padding]}`}>
          {title ? (
            <div className="flex h-8 flex-col justify-center">
              <Skeleton width="1/2" />
            </div>
          ) : null}
          <div className="flex h-14 flex-col justify-center">
            <Skeleton lines={2} width="3/4" />
          </div>
        </div>
        {footer ? (
          <div className="flex min-h-tap items-center border-t border-neutral-150 bg-neutral-50/50 p-4">
            <Skeleton width="1/2" />
          </div>
        ) : null}
      </div>
    );
  }

  const hasHeader = Boolean(title || description || action);
  return (
    <div className={frame}>
      {media ? <Cover media={media} aspect={aspect} /> : null}
      <div className={`flex flex-1 flex-col ${gapClass[padding]} ${paddingClass[padding]}`}>
        {hasHeader ? (
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              {title ? (
                <Title className="text-body font-medium text-neutral-900">
                  {href ? (
                    <Link href={href} className={stretchedLink}>
                      {title}
                    </Link>
                  ) : (
                    title
                  )}
                </Title>
              ) : null}
              {description ? <p className="text-control text-neutral-600">{description}</p> : null}
            </div>
            {action ? <div className={`shrink-0 ${href ? "relative z-10" : ""}`}>{action}</div> : null}
          </div>
        ) : null}
        {children}
      </div>
      {footer ? <div className={`mt-auto border-t border-neutral-150 bg-neutral-50/50 p-4 ${href ? "relative z-10" : ""}`}>{footer}</div> : null}
    </div>
  );
}
