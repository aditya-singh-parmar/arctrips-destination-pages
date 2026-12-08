import Logo from "../foundations/Logo";
import { Caption } from "../typography";
import { categoryMeta } from "../lib/categories";
import type { Listing, Photo } from "../lib/types";
import PhotoFrame from "./PhotoFrame";

export type DockSignProps = {
  /** The listing the sign stands for. Its category picks the icon and the label. */
  listing: Listing;
  /** The place the sign stands in: a dock, a driveway, a trailhead. */
  photo: Photo;
  /** The small line at the foot of the board, for example "Booked through ArcTrips". */
  line: string;
};

/**
 * A charter dock or cabin driveway sign, drawn from tokens and set over a
 * real photograph so it reads as an application: a navy board with the white
 * lockup, the listing name, the category icon and label, and one small line.
 * Server component.
 */
export default function DockSign({ listing, photo, line }: DockSignProps) {
  const { icon: Icon, label } = categoryMeta[listing.category];
  return (
    <PhotoFrame photo={photo} aspect="1/1" className="md:aspect-16/9" sizes="(min-width: 1024px) 760px, 100vw">
      <div className="absolute inset-x-0 bottom-0 flex justify-center px-4 md:justify-start md:px-12">
        <div className="flex w-full max-w-xs flex-col items-center">
          <div data-ground="navy" className="flex w-full flex-col gap-4 rounded-control bg-navy p-6 shadow-raise">
            <Logo variant="lockup" colourway="white" size="sm" />
            <div className="flex flex-col gap-2 border-t border-azure-800 pt-4">
              <p className="text-panel text-paper">{listing.title}</p>
              <p className="flex items-center gap-2 text-control text-paper">
                <Icon size={24} strokeWidth={2} aria-hidden="true" focusable="false" className="shrink-0" />
                <span>{label}</span>
              </p>
            </div>
            <Caption tone="onNavy">{line}</Caption>
          </div>
          <div className="flex w-full justify-between px-8" aria-hidden="true">
            <span className="h-12 w-3 bg-neutral-800" />
            <span className="h-12 w-3 bg-neutral-800" />
          </div>
        </div>
      </div>
    </PhotoFrame>
  );
}
