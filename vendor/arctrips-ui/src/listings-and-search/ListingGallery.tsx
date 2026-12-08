"use client";

import { Images } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { Button } from "../buttons-and-links";
import { Dialog } from "../overlays";
import { EmptyState, Skeleton } from "../feedback-and-status";
import type { DataState } from "../feedback-and-status/status";
import { Caption } from "../typography";
import { formatCount } from "../lib/format";
import type { Photo } from "../lib/types";

export type ListingGalleryProps = {
  photos: Photo[];
  /** The title of the listing. Names the region and the dialog. */
  title: string;
  state?: DataState;
  onRetry?: () => void;
  /** The empty and error words, written for a guest. A host previewing a listing can override them. */
  emptyTitle?: string;
  emptyBody?: string;
  errorTitle?: string;
  errorBody?: string;
};

/** Where each photo sits on the md grid, by how many photos there are. Whole class names, so Tailwind sees them. */
const wholeGrid = "col-span-4 row-span-2";
const half = "col-span-2 row-span-2";
const wide = "col-span-2";
const cell = "col-span-1";

function cellClasses(count: number): string[] {
  if (count <= 1) return [wholeGrid];
  if (count === 2) return [half, half];
  if (count === 3) return [half, wide, wide];
  if (count === 4) return [half, wide, cell, cell];
  return [half, cell, cell, cell, cell];
}

const gridShell = "hidden aspect-video grid-cols-4 grid-rows-2 gap-3 md:grid";
/** Each tile is its own rounded photo with a media shadow. Each opens the full set at that photo. */
const tile = "group relative block size-full overflow-hidden rounded-card bg-neutral-100 shadow-media focus-visible:-outline-offset-2";
const tilePhoto = "object-cover transition-transform duration-300 ease-arc motion-safe:group-hover:scale-105";

/** The "+N" cover on the last tile when more photos wait in the dialog. */
function MoreCover({ more }: { more: number }) {
  return (
    <span className="absolute inset-0 flex items-center justify-center bg-navy/60 text-title-lg font-semibold text-paper tabular-nums">
      {`+${more}`}
      <span className="sr-only">{` more ${more === 1 ? "photo" : "photos"}`}</span>
    </span>
  );
}

function GallerySkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      <span className="sr-only">Loading photos</span>
      <div className="md:hidden">
        <Skeleton shape="block" aspect="16/9" />
      </div>
      <div className={gridShell}>
        {cellClasses(5).map((c, i) => (
          <div key={i} className={`${c} *:h-full`}>
            <Skeleton shape="block" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The photo set at the top of a listing page, with a view of every photo. */
export default function ListingGallery({
  photos,
  title,
  state = "ready",
  onRetry,
  emptyTitle = "No photos yet",
  emptyBody = "This listing has no photos to show yet.",
  errorTitle = "Photos did not load",
  errorBody = "Nothing was lost. Try again to load the photos.",
}: ListingGalleryProps) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(0);
  const uid = useId();

  // Land the dialog on the photo that was chosen.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => document.getElementById(`${uid}-photo-${start}`)?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [open, start, uid]);

  if (state === "loading") return <GallerySkeleton />;
  if (state === "error") return <EmptyState tone="error" title={errorTitle} body={errorBody} onRetry={onRetry} />;
  if (state === "empty" || photos.length === 0) return <EmptyState title={emptyTitle} body={emptyBody} />;

  const count = photos.length;
  const shown = photos.slice(0, 5);
  const classes = cellClasses(shown.length);
  const more = count - shown.length;
  const allLabel = `Show all ${formatCount(count, "photo", "photos")}`;
  // Below md: the lead photo, then up to four more in two columns.
  const phoneRest = photos.slice(1, 5);
  const phoneMore = count - 5;

  const openAt = (index: number) => {
    setStart(index);
    setOpen(true);
  };

  const photoButton = (photo: Photo, i: number, sizes: string, cover: number) => (
    <button type="button" aria-haspopup="dialog" onClick={() => openAt(i)} className={tile}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={i === 0} className={tilePhoto} />
      {cover > 0 ? <MoreCover more={cover} /> : null}
    </button>
  );

  return (
    <div className="flex flex-col gap-3" role="region" aria-label={`Photos of ${title}`}>
      {/* From md: the lead photo and up to four more, 16 to 9. */}
      <div className={gridShell}>
        {shown.map((photo, i) => (
          <div key={photo.src} className={classes[i]}>
            {photoButton(photo, i, i === 0 ? "(min-width: 1200px) 600px, 50vw" : "(min-width: 1200px) 300px, 25vw", i === shown.length - 1 ? more : 0)}
          </div>
        ))}
      </div>

      {/* Below md: the lead photo at 16 to 9, then two columns of 4 to 3. */}
      <div className="flex flex-col gap-3 md:hidden">
        <div className="relative aspect-video">{photoButton(photos[0], 0, "100vw", 0)}</div>
        {phoneRest.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {phoneRest.map((photo, i) => (
              <div key={photo.src} className="relative aspect-4/3">
                {photoButton(photo, i + 1, "50vw", i === phoneRest.length - 1 ? phoneMore : 0)}
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" iconStart={Images} onClick={() => openAt(0)}>
            {allLabel}
          </Button>
        </div>
      ) : null}

      <Dialog open={open} onClose={() => setOpen(false)} title={`Photos of ${title}`} description={formatCount(count, "photo", "photos")} size="xl">
        <ul className="flex flex-col gap-3">
          {open
            ? photos.map((photo, i) => (
                <li key={photo.src} id={`${uid}-photo-${i}`} className="flex scroll-mt-2 flex-col gap-2">
                  <div className="relative aspect-video overflow-hidden rounded-control bg-neutral-100">
                    <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1200px) 700px, 100vw" className="object-cover" />
                  </div>
                  <Caption>{photo.alt}</Caption>
                </li>
              ))
            : null}
        </ul>
      </Dialog>
    </div>
  );
}
