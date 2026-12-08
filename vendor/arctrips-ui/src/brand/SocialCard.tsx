import Image from "next/image";
import Logo from "../foundations/Logo";
import type { Photo } from "../lib/types";

export type SocialCardVariant = "listing" | "guide" | "default";

export type SocialCardProps = {
  /** `listing` carries a price line, `guide` a byline, `default` is the brand card with the promise. */
  variant: SocialCardVariant;
  photo: Photo;
  /** The listing name, the guide title or the promise. */
  title: string;
  /** The price line for a listing, the byline for a guide. Leave it out on the default card. */
  detail?: string;
  /** The address shown bottom right, for example "arctrips.com". */
  url: string;
};

/**
 * The 1200 by 630 Open Graph card, scaled to fit its column: a photograph
 * under a navy scrim, the white mark, a title and the address. The frame is
 * exactly 40 by 21, which is 1200 by 630. Server component.
 */
export default function SocialCard({ variant, photo, title, detail, url }: SocialCardProps) {
  const isBrand = variant === "default";
  return (
    <div data-ground="navy" className="@container relative isolate flex aspect-40/21 w-full overflow-clip rounded-card bg-navy shadow-media">
      <Image src={photo.src} alt="" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
      <div className="absolute inset-0 bg-navy/62" />
      <div className="relative flex flex-1 flex-col justify-between gap-4 p-4 @md:p-6 @2xl:p-8">
        {isBrand ? <Logo variant="lockup" colourway="white" size="md" /> : <Logo variant="mark" colourway="white" size="sm" />}
        <div className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-control-sm font-bold text-balance text-paper @md:text-panel @2xl:text-section">{title}</p>
            {detail ? <p className="text-control-sm text-paper @md:text-control @2xl:text-panel @2xl:font-normal">{detail}</p> : null}
          </div>
          <p className="text-control-sm shrink-0 font-semibold text-paper">{url}</p>
        </div>
      </div>
    </div>
  );
}
