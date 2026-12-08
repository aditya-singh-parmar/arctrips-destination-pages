import Image from "next/image";
import type { Photo } from "../lib/types";

export type ArticleFigureSize = "text" | "wide" | "full";
export type ArticleFigureAspect = "photo" | "hero" | "portrait" | "square";

export type ArticleFigureProps = {
  photo: Photo;
  caption?: string;
  /** The photographer or source, written after the caption as "Photo: name". */
  credit?: string;
  /** text fits the reading column, wide runs to 56rem, full fills its container. */
  size?: ArticleFigureSize;
  /** photo is 4/3, hero is 16/9, portrait is 3/4, square is 1/1 (a photo grid tile). Defaults to hero for wide and photo for text and full. */
  aspect?: ArticleFigureAspect;
  /** Set on the hero only, so the browser loads it first. */
  priority?: boolean;
};

const widthClass: Record<ArticleFigureSize, string> = {
  text: "max-w-measure",
  wide: "max-w-4xl",
  full: "max-w-none",
};

/** Every aspect is one fixed frame ratio, so the page never shifts as the photo loads. */
const frameClass: Record<ArticleFigureAspect, string> = {
  photo: "aspect-4/3",
  hero: "aspect-16/9",
  portrait: "aspect-3/4",
  square: "aspect-square",
};

const sizesAttr: Record<ArticleFigureSize, string> = {
  text: "(min-width: 768px) 690px, 100vw",
  wide: "(min-width: 1024px) 896px, 100vw",
  full: "(min-width: 1200px) 1120px, 100vw",
};

/** A photo with an optional caption and credit, in a 14px frame with the media shadow. Server component. */
export default function ArticleFigure({ photo, caption, credit, size = "text", aspect, priority = false }: ArticleFigureProps) {
  return (
    <figure className={`flex w-full min-w-0 flex-col gap-3 ${widthClass[size]}`}>
      <div className={`relative w-full overflow-hidden rounded-card shadow-media ${frameClass[aspect ?? (size === "wide" ? "hero" : "photo")]}`}>
        <Image src={photo.src} alt={photo.alt} fill sizes={sizesAttr[size]} priority={priority} className="object-cover" />
      </div>
      {caption || credit ? (
        <figcaption className="max-w-measure text-control-sm text-neutral-600">
          {caption}
          {caption && credit ? " " : null}
          {credit ? <span>Photo: {credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
