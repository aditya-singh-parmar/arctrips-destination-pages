import Link from "next/link";
import Image from "next/image";
import type { Place } from "../_lib/model";

/* A place as photo plus description (Herm): the full row on an activity page. */
export function PlaceRow({ place, priority = false }: { place: Place; priority?: boolean }) {
  return (
    <article id={place.id} className="grid grid-cols-1 gap-6 border-t border-neutral-150 py-12 first:border-t-0 first:pt-0 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
      {place.photo ? (
        <div className="relative aspect-4/3 overflow-hidden rounded-card bg-neutral-100">
          <Image src={place.photo.src} alt={place.photo.alt} fill sizes="(min-width: 768px) 40vw, 100vw" priority={priority} className="object-cover" />
        </div>
      ) : null}
      <div className={`flex max-w-measure flex-col gap-4 ${place.photo ? "" : "md:col-span-2"}`}>
        <h3 className="text-subheading text-neutral-900">{place.name}</h3>
        <p className="text-body text-neutral-800">{place.text}</p>
        {place.note ? (
          <p className="text-body text-neutral-800">
            <span className="font-semibold text-neutral-900">Good to know. </span>
            {place.note}
          </p>
        ) : null}
      </div>
    </article>
  );
}

/* A place as a photo card with the name and description below (Herm, the Sidney things-to-do layout).
   Keyboard focus draws one ring round the card, as the ds cards do. */
export function PlaceCard({ place, href }: { place: Place; href: string }) {
  return (
    <article className="group relative flex flex-col gap-4 rounded-card has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-azure-600">
      <div className="relative aspect-4/3 overflow-hidden rounded-card bg-neutral-100">
        {place.photo ? <Image src={place.photo.src} alt={place.photo.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out-expo motion-safe:group-hover:scale-[1.04]" /> : null}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="text-subheading text-neutral-900">
          <Link href={href} className="underline-offset-4 after:absolute after:inset-0 after:content-[''] group-hover:underline focus-visible:outline-none">
            {place.name}
          </Link>
        </h3>
        <p className="line-clamp-3 text-body text-neutral-600">{place.text}</p>
      </div>
    </article>
  );
}
