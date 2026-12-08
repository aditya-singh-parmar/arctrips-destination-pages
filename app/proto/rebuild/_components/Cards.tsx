import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { Photo } from "@arctrips/ui/lib/types";

/* A photo, a name and one line: the one shape a card earns here (DESIGN.md: cards only for photo plus name). */
export function PhotoCard({ photo, title, text, meta, href, priority = false }: { photo: Photo; title: string; text?: string; meta?: string; href: string; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col gap-4">
      <div className="relative aspect-4/3 overflow-hidden rounded-card bg-neutral-100 shadow-media">
        <Image src={photo.src} alt="" fill priority={priority} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-300 ease-arc motion-safe:group-hover:scale-105" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-panel text-neutral-900">
          <Link href={href} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline focus-visible:outline-none">
            {title}
          </Link>
        </h3>
        {meta ? <p className="text-control text-neutral-600 tabular-nums">{meta}</p> : null}
        {text ? <p className="line-clamp-2 text-body text-neutral-600">{text}</p> : null}
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute -inset-2 rounded-card ring-azure-600/50 group-has-focus-visible:ring-3" />
    </article>
  );
}

/* A dense list row: thumbnail, name, one line. For long lists where a card grid would be card soup. */
export function RowLink({ photo, title, text, href }: { photo?: Photo; title: string; text?: string; href: string }) {
  return (
    <li>
      <Link href={href} className="group flex min-h-tap items-center gap-4 rounded-control py-3 transition-colors duration-150 ease-arc hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-azure-600/50 md:px-2">
        {photo ? (
          <span className="relative aspect-4/3 w-24 shrink-0 overflow-hidden rounded-control bg-neutral-100">
            <Image src={photo.src} alt="" fill sizes="96px" className="object-cover" />
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-body font-semibold text-neutral-900 group-hover:underline group-hover:underline-offset-4">{title}</span>
          {text ? <span className="line-clamp-2 text-control text-neutral-600">{text}</span> : null}
        </span>
        <ChevronRight aria-hidden="true" size={20} strokeWidth={2} className="shrink-0 text-neutral-600 transition-transform duration-200 ease-arc group-hover:translate-x-1" />
      </Link>
    </li>
  );
}
