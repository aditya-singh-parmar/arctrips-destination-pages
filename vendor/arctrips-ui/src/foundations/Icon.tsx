import type { LucideIcon } from "lucide-react";
import { categoryMeta } from "../lib/categories";
import type { CategoryId } from "../lib/types";
import ArcTripsIcon, { type ArcTripsIconName } from "./ArcTripsIcon";

type IconSize = 12 | 14 | 16 | 20 | 24;

/** Exactly one source: a lucide component, or the name of an ArcTrips original. */
type IconSource =
  | { icon: LucideIcon; original?: never }
  | { original: ArcTripsIconName; icon?: never };

export type IconProps = IconSource & {
  /** 16 beside a label (every Whale button), 14 and 12 in the small buttons, 20 and 24 standing alone. */
  size?: IconSize;
  /** Set it only when the icon is the one thing naming its control. */
  label?: string;
  /** Fills the glyph with the text colour, for a star in a rating row. Default false. */
  filled?: boolean;
  /** Colour utilities only, for example text-azure-600. */
  className?: string;
};

/**
 * The single way to draw an icon: a lucide component, or an ArcTrips original by
 * name. Stroke width 2, five sizes, colour from the text around it. Hidden from
 * assistive tech unless it has a label. Server component.
 */
export default function Icon({ icon: Glyph, original, size = 20, label, filled = false, className }: IconProps) {
  if (original) return <ArcTripsIcon name={original} size={size} aria-label={label} className={className} />;
  if (!Glyph) return null;
  // Pass fill only when filled: fill={undefined} overrides lucide's fill="none" and draws every glyph solid black.
  const fill = filled ? { fill: "currentColor" } : {};
  if (label) return <Glyph size={size} strokeWidth={2} {...fill} className={className} role="img" aria-label={label} />;
  return <Glyph size={size} strokeWidth={2} {...fill} className={className} aria-hidden="true" focusable="false" />;
}

export type CategoryIconProps = {
  category: CategoryId;
  size?: IconSize;
  /** Draw the category label after the icon. Without it the icon carries the label itself. */
  withLabel?: boolean;
};

/** The icon for a listing category, from categoryMeta, and optionally its label. */
export function CategoryIcon({ category, size = 20, withLabel = false }: CategoryIconProps) {
  const meta = categoryMeta[category];
  if (!withLabel) return <Icon icon={meta.icon} size={size} label={meta.label} />;
  return (
    <span className="inline-flex items-center gap-2">
      <Icon icon={meta.icon} size={size} />
      <span className="text-control-sm font-medium text-neutral-600">{meta.label}</span>
    </span>
  );
}
