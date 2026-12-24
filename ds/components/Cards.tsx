import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "./Button";
import { cx, type Level, type Photo } from "../cx";
import { Heading } from "../Heading";

/* Shared mechanics. The whole card is one link (the title's link stretched over it), the photo eases in on
   hover, and keyboard focus draws one ring round the card. */
const stretch = "after:absolute after:inset-0 after:content-[''] focus-visible:outline-none";
const focusRing = "rounded-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-azure-600";
const zoom = "object-cover transition-transform duration-700 ease-out-expo motion-safe:group-hover:scale-[1.04]";

function Media({ photo, aspect, sizes, priority, children }: { photo: Photo; aspect: string; sizes: string; priority?: boolean; children?: React.ReactNode }) {
  return (
    <div className={cx("relative overflow-hidden rounded-card bg-neutral-100", aspect)}>
      <Image src={photo.src} alt={photo.alt} fill priority={priority} sizes={sizes} className={zoom} />
      {children}
    </div>
  );
}

/**
 * A place: region, destination, itinerary. Photo, an optional meta line ("7 days, Tofino and Ucluelet"), the
 * name, one line, and "Explore <name>". No box: the photo is the card. Without an href it reads "Coming soon".
 */
export function DestinationCard({ photo, title, text, meta, href, cta, level = 3, priority, sizes = "(min-width: 1024px) 560px, (min-width: 640px) 50vw, 100vw", aspect = "aspect-3/2" }: { photo: Photo; title: string; text?: string; meta?: string; href?: string; cta?: string; level?: Level; priority?: boolean; sizes?: string; aspect?: string }) {
  return (
    <article className={cx("group relative flex h-full flex-col gap-5", href && focusRing)}>
      <Media photo={photo} aspect={aspect} sizes={sizes} priority={priority} />
      <div className="flex flex-1 flex-col gap-2">
        {meta ? <p className="text-body text-neutral-600 tabular-nums">{meta}</p> : null}
        <Heading level={level} className="text-subheading">
          {href ? (
            <Link href={href} className={stretch}>
              {title}
            </Link>
          ) : (
            title
          )}
        </Heading>
        {text ? <p className="text-body text-neutral-600">{text}</p> : null}
        <p className="mt-auto pt-1">
          {href ? (
            <span className="inline-flex items-center gap-1.5 text-body text-azure-700 group-hover:text-azure-800 group-hover:underline">
              {cta ?? `Explore ${title}`}
              <ArrowRight aria-hidden size={17} strokeWidth={1.75} className="transition-transform duration-200 ease-out-expo group-hover:translate-x-0.5" />
            </span>
          ) : (
            <Badge>Coming soon</Badge>
          )}
        </p>
      </div>
    </article>
  );
}
