import { Caption, Heading, Text } from "../typography";
import type { Photo } from "../lib/types";
import { colourHex } from "./hex";
import PhotoFrame from "./PhotoFrame";

export type BrandColour = "azure" | "ocean" | "navy";

export type ColourStoryItem = {
  colour: BrandColour;
  /** The colour's name, for example "Pacific azure". */
  name: string;
  /** Where the colour comes from, in one plain line. */
  story: string;
  /** What the colour does in the system. */
  role: string;
  /** The photograph the colour is taken from. */
  photo: Photo;
};

export type ColourStoryProps = { colours: readonly ColourStoryItem[] };

/** The brand token behind each colour, and its complete fill class. */
const swatch: Record<BrandColour, { token: string; fill: string }> = {
  azure: { token: "azure-600", fill: "bg-azure-600" },
  ocean: { token: "ocean-600", fill: "bg-ocean-600" },
  navy: { token: "navy", fill: "bg-navy" },
};

/**
 * Each brand colour as an image-backed swatch: the photograph it was taken
 * from, the swatch with its name, hex and token, and the one line of its
 * story and its role. Server component: the hex is read from the tokens.
 */
export default function ColourStory({ colours }: ColourStoryProps) {
  return (
    <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
      {colours.map((item) => {
        const s = swatch[item.colour];
        return (
          <li key={item.colour} className="min-w-0">
            <figure className="flex h-full flex-col overflow-hidden rounded-card bg-paper ring-1 ring-neutral-900/10">
              <PhotoFrame photo={item.photo} aspect="4/3" flat sizes="(min-width: 1024px) 380px, (min-width: 768px) 33vw, 100vw" />
              <div data-ground="navy" className={`${s.fill} flex flex-col gap-2 p-6 text-paper`}>
                <Heading level={4} tone="paper">{item.name}</Heading>
                <p className="flex flex-wrap items-baseline gap-x-4 font-mono text-control-sm text-paper">
                  <span>{colourHex(s.token)}</span>
                  <span>{s.token}</span>
                </p>
              </div>
              <figcaption className="flex flex-1 flex-col gap-2 p-6">
                <Text>{item.story}</Text>
                <Caption>{item.role}</Caption>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
