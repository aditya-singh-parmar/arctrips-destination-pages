import type { ElementType, ReactNode } from "react";
import type { LayoutAttrs, Placement } from "./types";

type Ground = "paper" | "sunken" | "navy" | "tint" | "ocean";
/** `lifted` and `plate` are the old names of `lift` and `raise`. */
type Elevation = "flat" | "lift" | "raise" | "media" | "lifted" | "plate" | "none";
type Padding = 4 | 6 | 8 | "responsive" | "none";

export type SurfaceProps = LayoutAttrs &
  Placement & {
    children: ReactNode;
    /** `tint` is an azure callout and `ocean` an ocean one, both with the 9px radius and 16px padding. */
    ground?: Ground;
    /** One value. `flat` is the 1px hairline ring a Whale card rests on. Lift, raise and media are the navy tinted shadows. Tint, ocean and sunken default to `none`. */
    elevation?: Elevation;
    /** `responsive` is 24px, then 32px from 768px. `none` is for content that runs edge to edge, such as a clipped frame. */
    padding?: Padding;
    /** A band along the bottom edge: neutral-50 at half strength under a hairline, edge to edge. */
    footer?: ReactNode;
    /** The whole panel is one target: hover lift, focus ring and a transition. Pair it with a stretched link. */
    interactive?: boolean;
    as?: "div" | "aside" | "section";
  };

const groundClass: Record<Ground, string> = {
  paper: "rounded-card bg-paper",
  sunken: "rounded-card bg-neutral-50",
  navy: "rounded-card bg-navy text-paper",
  tint: "rounded-control bg-azure-100 text-azure-800",
  ocean: "rounded-control bg-ocean-100 text-ocean-800",
};

/** A flat panel rests on a hairline ring, never a border and a shadow together. A navy panel takes a paper hairline. */
const flatClass: Record<Ground, string> = {
  paper: "ring-1 ring-neutral-900/10",
  sunken: "ring-1 ring-neutral-900/10",
  navy: "ring-1 ring-paper/20",
  tint: "",
  ocean: "",
};

const elevationClass = {
  lift: "shadow-lift",
  raise: "shadow-raise",
  media: "shadow-media",
  lifted: "shadow-lift",
  plate: "shadow-raise",
  none: "",
} as const;

const paddingClass: Record<Padding, string> = { 4: "p-4", 6: "p-6", 8: "p-8", responsive: "p-6 md:p-8", none: "p-0" };

/** Hover takes the lift shadow. A keyboard focus on any child draws the ring on the panel. */
const interactiveClass: Record<Ground, string> = {
  paper: "group relative transition-shadow duration-300 ease-arc hover:shadow-lift has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-azure-600/50",
  sunken: "group relative transition-shadow duration-300 ease-arc hover:shadow-lift has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-azure-600/50",
  navy: "group relative transition-shadow duration-300 ease-arc hover:shadow-lift has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-azure-300",
  tint: "group relative transition-colors duration-200 ease-arc hover:bg-azure-200 has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-azure-600/50",
  ocean: "group relative transition-colors duration-200 ease-arc hover:bg-ocean-200 has-focus-visible:outline-3 has-focus-visible:outline-offset-1 has-focus-visible:outline-azure-600/50",
};

export default function Surface({
  children,
  ground = "paper",
  elevation,
  padding,
  footer,
  interactive = false,
  as = "div",
  className,
  ...rest
}: SurfaceProps) {
  const Tag: ElementType = as;
  const callout = ground === "tint" || ground === "ocean";
  const resolved: Elevation = elevation ?? (ground === "sunken" || callout ? "none" : "flat");
  const pad = padding ?? (callout ? 4 : 6);
  const classes = [
    groundClass[ground],
    resolved === "flat" ? flatClass[ground] : elevationClass[resolved],
    footer ? "overflow-hidden" : "",
    footer ? "p-0" : paddingClass[pad],
    interactive ? interactiveClass[ground] : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag className={classes} data-ground={ground === "navy" ? "navy" : undefined} {...rest}>
      {footer ? (
        <>
          <div className={paddingClass[pad]}>{children}</div>
          <div className="border-t border-neutral-150 bg-neutral-50/50 p-4">{footer}</div>
        </>
      ) : (
        children
      )}
    </Tag>
  );
}
