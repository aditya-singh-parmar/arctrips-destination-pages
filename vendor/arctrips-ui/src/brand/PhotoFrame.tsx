import Image from "next/image";
import type { ReactNode } from "react";
import type { Photo } from "../lib/types";

export type PhotoAspect = "1/1" | "3/2" | "4/3" | "3/4" | "16/9" | "40/21" | "148/105" | "9/16" | "3/1" | "5/2" | "free";

/** Complete class names, so Tailwind can read every one. */
const aspectClass: Record<PhotoAspect, string> = {
  "1/1": "aspect-square",
  "3/2": "aspect-3/2",
  "4/3": "aspect-4/3",
  "3/4": "aspect-3/4",
  "16/9": "aspect-16/9",
  "40/21": "aspect-40/21",
  "148/105": "aspect-148/105",
  "9/16": "aspect-9/16",
  "3/1": "aspect-3/1",
  "5/2": "aspect-5/2",
  free: "h-full",
};

export type PhotoFrameProps = {
  photo: Photo;
  /** `free` draws no ratio: the frame fills the height its parent gives it, so a layout sets the crop (a band that fills a column, or a fixed strip). */
  aspect: PhotoAspect;
  /** The `sizes` attribute for next/image. */
  sizes: string;
  /** Overlays such as a scrim and text, drawn above the photo. */
  children?: ReactNode;
  /** Square corners, for a frame that a parent already clips. */
  flat?: boolean;
  /** The corner radius: `card` 14px (default) or `control` 9px, for a 40px row thumbnail. `flat` wins. */
  radius?: "card" | "control";
  /** Empty alt text, when an adjacent label already names the picture. */
  decorative?: boolean;
  priority?: boolean;
  /** Puts the media shadow under the frame: the photograph rests on the page. */
  lifted?: boolean;
  className?: string;
};

/** A real photograph cropped to a ratio, with the card corners. Aspects are 4:3 (photo), 16:9 (hero) and 3:4 (portrait), plus the print and share ratios. `lifted` adds the media shadow. Server component. */
export default function PhotoFrame({ photo, aspect, sizes, children, flat = false, radius = "card", decorative = false, priority = false, lifted = false, className }: PhotoFrameProps) {
  const classes = ["relative isolate w-full overflow-hidden bg-neutral-100", aspectClass[aspect], flat ? "" : radius === "control" ? "rounded-control" : "rounded-card", lifted ? "shadow-media" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={classes}>
      <Image src={photo.src} alt={decorative ? "" : photo.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      {children}
    </div>
  );
}
