import Image from "next/image";
import type { ElementType, ReactNode } from "react";
import Container from "./Container";
import type { LayoutAttrs, Placement } from "./types";

type Ground = "paper" | "sunken" | "navy" | "media";
type Spacing = "section" | "compact" | "hero" | "strip";

export type SectionImage = { src: string; alt?: string; width: number; height: number };

export type SectionProps = Pick<LayoutAttrs, "id"> &
  Placement & {
    children: ReactNode;
    /** `media` fills the band with a photograph under a navy scrim, and sets the text in paper. It needs `image`. */
    ground?: Ground;
    /** The photograph for `ground="media"`. Decorative unless it has alt text. */
    image?: SectionImage;
    /** Wrap the children in a Container. Turn off inside a shell that already has one. */
    contained?: boolean;
    /** A hairline along the top edge. */
    divider?: boolean;
    /** The id of the heading that names this section. */
    labelledBy?: string;
    as?: "section" | "div";
    /** `section` is the fluid 64 to 104px rhythm. `compact` is a fixed 64px. `hero` is 48/64px above and 64/96px below. `strip` is 24/32px, for a band that holds a search bar. */
    spacing?: Spacing;
  };

const groundClass: Record<Ground, string> = {
  paper: "bg-paper",
  sunken: "bg-neutral-50",
  navy: "bg-navy text-paper",
  media: "relative isolate overflow-hidden bg-navy text-paper",
};

const spacingClass: Record<Spacing, string> = {
  section: "py-section",
  compact: "py-16",
  hero: "pt-12 pb-16 md:pt-16 md:pb-24",
  strip: "py-6 md:py-8",
};

/** Whale's hero scrim: a flat 75% navy on a phone, a left to right fade from 85% to 15% from 768px. */
const scrimClass = "absolute inset-0 -z-10 bg-navy/75 md:bg-transparent md:bg-linear-to-r md:from-navy/85 md:via-navy/80 md:via-60% md:to-navy/15";

export default function Section({
  children,
  ground = "paper",
  image,
  contained = true,
  divider = false,
  labelledBy,
  as = "section",
  spacing = "section",
  className,
  id,
}: SectionProps) {
  const Tag: ElementType = as;
  const dark = ground === "navy" || ground === "media";
  const classes = [groundClass[ground], spacingClass[spacing], divider ? "border-t border-neutral-150" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag id={id} aria-labelledby={labelledBy} data-ground={dark ? "navy" : undefined} className={classes}>
      {ground === "media" && image ? (
        <>
          <Image src={image.src} alt={image.alt ?? ""} width={image.width} height={image.height} sizes="100vw" className="absolute inset-0 -z-20 size-full object-cover" />
          <div aria-hidden="true" className={scrimClass} />
        </>
      ) : null}
      {contained ? <Container>{children}</Container> : children}
    </Tag>
  );
}
