import type { ReactNode } from "react";

type IconSize = 12 | 14 | 16 | 20 | 24;

/** The twelve ArcTrips originals: what lucide-react does not draw, in lucide's own construction. */
export const arcTripsIconNames = [
  "whale",
  "orca-fin",
  "kayak",
  "halibut",
  "salmon",
  "crab",
  "crab-pot",
  "float-plane",
  "tide",
  "rainforest",
  "cabin",
  "dock",
] as const;

export type ArcTripsIconName = (typeof arcTripsIconNames)[number];

/** The plain-language name of each original, for the icon browser and for labels. */
export const arcTripsIconLabels: Record<ArcTripsIconName, string> = {
  whale: "Whale",
  "orca-fin": "Orca fin",
  kayak: "Kayak",
  halibut: "Halibut",
  salmon: "Salmon",
  crab: "Crab",
  "crab-pot": "Crab pot",
  "float-plane": "Float plane",
  tide: "Tide gauge",
  rainforest: "Rainforest cedar",
  cabin: "Cabin",
  dock: "Dock",
};

/**
 * Drawn on lucide's grid: 24 by 24 viewBox, no fill, 2px stroke in currentColor,
 * round caps and joins, shapes inside the 2px padding, no shape finer than the stroke.
 */
const shapes: Record<ArcTripsIconName, ReactNode> = {
  whale: (
    <>
      <path d="M2 15c0-3.3 3.6-5.5 8-5.5 3.6 0 6.4 1.3 8 4" />
      <path d="M2 15c.6 3 4 5 8.5 5 3.2 0 5.5-1 7-3l.5-3.5" />
      <path d="M18 13.5c1.6-1.3 2.2-3.3 2.2-5.8" />
      <path d="M16.7 4.7c1.8.2 3 1.5 3.5 3 .4-1.5 1.7-2.8 3.3-3" />
      <path d="M6 14h.01" />
      <path d="M9 7c0-1.5-.9-2.6-2.5-3.2M9 7c0-1.5.9-2.6 2.5-3.2" />
    </>
  ),
  "orca-fin": (
    <>
      <path d="M6 16.5C7.5 11 10.5 6 15 3c.1 5.5 1 10.5 3.5 13.5" />
      <path d="M2 19c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
    </>
  ),
  kayak: (
    <>
      <path d="M2 16c3 3.5 17 3.5 20 0-1-1-2-1.5-3.5-1.5h-13C4 14.5 3 15 2 16z" />
      <path d="M9 14.5c0-1.8 1.2-3 3-3s3 1.2 3 3" />
      <path d="M5 6.5 18 14" />
      <path d="M3.2 5.2 5.7 2.8 8 5.6 5.3 7.8z" />
      <path d="M16.5 12.6 18.7 10.4 21 13.2 18.6 15.4z" />
    </>
  ),
  halibut: (
    <>
      <path d="M2.5 12 11 4l8 8-8 8z" />
      <path d="M19 12l3-3.5v7z" />
      <path d="M6.8 10.5h.01M8.8 8.7h.01" />
    </>
  ),
  salmon: (
    <>
      <path d="M2 12c3-3.8 8-4.8 12.4-2.6L18 8l4-2-2.5 6 2.5 6-4-2-3.6-1.4C10 16.6 5 15.6 2 12z" />
      <path d="M6 11h.01" />
      <path d="M9 9.8c.8 1.4.8 2.6 0 4" />
    </>
  ),
  crab: (
    <>
      <path d="M6.5 14c0-3 2.5-5 5.5-5s5.5 2 5.5 5-2.5 4-5.5 4-5.5-1-5.5-4z" />
      <path d="M10 9V6.5M14 9V6.5" />
      <path d="M7 12 4.5 9.5C2.5 9 2.5 5 5 4.5" />
      <path d="M17 12l2.5-2.5C21.5 9 21.5 5 19 4.5" />
      <path d="M6.5 15 3 16.5M7.5 17.5 5 20M17.5 15l3.5 1.5M16.5 17.5 19 20" />
    </>
  ),
  "crab-pot": (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M9.5 10v11M14.5 10v11M4 15.5h16" />
      <path d="M12 10V7" />
      <circle cx="12" cy="5" r="2" />
    </>
  ),
  "float-plane": (
    <>
      <path d="M3.5 9.5h11.5c3 0 5.5 1 6 2.5-.5 1.5-3 2.5-6 2.5H6.5c-2 0-3-1-3-2.5z" />
      <path d="M3.5 9.5 2.5 5.5H5l2 4" />
      <path d="M9 4.5h9" />
      <path d="M13.5 4.5v5" />
      <path d="M4 20h13c1.5 0 2.5-.6 3.5-1.8" />
      <path d="M8.5 14.5V20M14.5 14.5V20" />
    </>
  ),
  tide: (
    <>
      <path d="M5 3v18" />
      <path d="M5 6.5h4M5 11h2.5M5 15.5h4" />
      <path d="M11 12c1.2-1 2.3-1 3.5 0s2.3 1 3.5 0 2-1 4 0" />
      <path d="M11 17c1.2-1 2.3-1 3.5 0s2.3 1 3.5 0 2-1 4 0" />
    </>
  ),
  rainforest: (
    <>
      <path d="M12 3v19" />
      <path d="M12 6c-1 2-2.5 3-4.5 3.5M12 6c1 2 2.5 3 4.5 3.5M12 11c-1.2 2.2-3 3.5-5.5 4M12 11c1.2 2.2 3 3.5 5.5 4M12 16c-1 1.8-2.5 2.8-4.5 3.2M12 16c1 1.8 2.5 2.8 4.5 3.2" />
      <path d="M8 22h8" />
    </>
  ),
  cabin: (
    <>
      <path d="M2.5 11.5 12 4l9.5 7.5" />
      <path d="M5 10v10h14V10" />
      <path d="M5 14.5h14" />
      <path d="M10.5 20v-3h3v3" />
      <path d="M16.5 7V4h2.5v5" />
    </>
  ),
  dock: (
    <>
      <path d="M2 9h20M4 12h16" />
      <path d="M6 12v5M12 12v5M18 12v5" />
      <path d="M2 20c1.2-1 2.3-1 3.5 0s2.3 1 3.5 0 2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0 2 1 2 0" />
    </>
  ),
};

export type ArcTripsIconProps = {
  name: ArcTripsIconName;
  /** 16 for dense UI, 20 beside a control label, 24 standing alone. */
  size?: IconSize;
  /** Set it only when the icon is the one thing naming its control. Without it the icon is decorative. */
  "aria-label"?: string;
  /** Placement and colour utilities only, for example text-azure-600. */
  className?: string;
};

/**
 * An ArcTrips original icon, sized and stroked exactly like a lucide icon so the
 * two sit side by side. Use it only for what lucide-react lacks. Server compatible.
 */
export default function ArcTripsIcon({ name, size = 20, "aria-label": ariaLabel, className }: ArcTripsIconProps) {
  const a11y = ariaLabel ? { role: "img", "aria-label": ariaLabel } : { "aria-hidden": true, focusable: "false" as const };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...a11y}
    >
      {shapes[name]}
    </svg>
  );
}
