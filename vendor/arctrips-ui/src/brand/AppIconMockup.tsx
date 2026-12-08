import { BatteryFull, Signal, Wifi } from "lucide-react";
import Image from "next/image";
import Logo from "../foundations/Logo";
import { Caption, Text } from "../typography";
import type { Photo } from "../lib/types";

export type AppIconMockupContent = {
  /** The clock in the status bar, for example "9:41". */
  time: string;
  /** The label under the app icon. */
  label: string;
  /** Accessible description of the phone crop. */
  alt: string;
  faviconGrounds: { paper: string; navy: string };
  favicons: { size: string; use: string }[];
};

export type AppIconMockupProps = {
  /** The home-screen wallpaper. */
  wallpaper: Photo;
  content: AppIconMockupContent;
};

/** Neighbouring apps are plain neutral rounded squares, with no logos. */
const neighbourFill = ["bg-paper", "bg-neutral-100", "bg-neutral-50", "bg-neutral-200"] as const;
const rows = 3;
const cols = 4;
/** The ArcTrips icon sits in row 2, column 3 of the grid. */
const iconCell = 6;

function Tile({ index, label }: { index: number; label: string }) {
  const isIcon = index === iconCell;
  return (
    <li className="flex min-w-0 flex-col items-center gap-1">
      {isIcon ? (
        <img src="/logo/arctrips-icon.svg" alt="" width={512} height={512} className="aspect-square w-full" />
      ) : (
        <span className={`aspect-square w-full rounded-card ${neighbourFill[index % neighbourFill.length]}`} />
      )}
      <span className="text-control-sm whitespace-nowrap text-neutral-900">{isIcon ? label : " "}</span>
    </li>
  );
}

/** The four favicon sizes, from the tab to the master. The 512 master is drawn at half size to fit the row. */
function FaviconRow({ ground, caption, sizes }: { ground: "paper" | "navy"; caption: string; sizes: AppIconMockupContent["favicons"] }) {
  const onNavy = ground === "navy";
  return (
    <div
      data-ground={onNavy ? "navy" : undefined}
      className={`flex flex-col gap-8 rounded-card p-6 md:p-8 ${onNavy ? "bg-navy" : "border border-neutral-150 bg-paper"}`}
    >
      <Text weight="semibold" tone={onNavy ? "onNavy" : "default"}>{caption}</Text>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-8">
        {sizes.map((s, i) => (
          <figure key={s.size} className="flex min-w-0 max-w-full flex-col gap-4">
            {i === 0 ? <Logo variant="icon" size="xs" /> : null}
            {i === 1 ? <Logo variant="icon" size="md" /> : null}
            {i === 2 ? <img src="/logo/arctrips-icon.svg" alt="" width={512} height={512} className="h-auto w-45" /> : null}
            {i === 3 ? <img src="/logo/arctrips-icon.svg" alt="" width={512} height={512} className="h-auto w-64 max-w-full" /> : null}
            <figcaption className="flex flex-col">
              <Text size="small" weight="semibold" tone={onNavy ? "onNavy" : "default"} tabular>{s.size}</Text>
              <Caption tone={onNavy ? "onNavy" : "default"}>{s.use}</Caption>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

/**
 * The app icon on a phone home screen, drawn from tokens, with the favicon
 * sizes 16, 32, 180 and 512 on paper and on navy. Server component.
 */
export default function AppIconMockup({ wallpaper, content }: AppIconMockupProps) {
  const tiles = Array.from({ length: rows * cols }, (_, i) => i);
  return (
    <div className="flex flex-col gap-12">
      <div className="mx-auto w-80 max-w-full">
        <div role="img" aria-label={content.alt} className="rounded-card bg-navy p-2 shadow-raise">
          <div className="relative isolate aspect-9/16 overflow-hidden rounded-control">
            <Image src={wallpaper.src} alt="" fill sizes="320px" className="object-cover" />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex flex-col gap-8 p-4">
                <div className="flex items-center justify-between text-neutral-900">
                  <span className="text-control-sm font-semibold tabular-nums">{content.time}</span>
                  <span className="flex items-center gap-2" aria-hidden="true">
                    <Signal size={16} strokeWidth={2} focusable="false" />
                    <Wifi size={16} strokeWidth={2} focusable="false" />
                    <BatteryFull size={16} strokeWidth={2} focusable="false" />
                  </span>
                </div>
                <ul className="grid grid-cols-4 gap-x-3 gap-y-4">
                  {tiles.map((i) => (
                    <Tile key={i} index={i} label={content.label} />
                  ))}
                </ul>
              </div>
              <ul className="m-3 grid grid-cols-4 gap-3 rounded-card bg-paper/40 p-3" aria-hidden="true">
                {neighbourFill.map((fill) => (
                  <li key={fill} className={`aspect-square rounded-card ${fill}`} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <FaviconRow ground="paper" caption={content.faviconGrounds.paper} sizes={content.favicons} />
        <FaviconRow ground="navy" caption={content.faviconGrounds.navy} sizes={content.favicons} />
      </div>
    </div>
  );
}
