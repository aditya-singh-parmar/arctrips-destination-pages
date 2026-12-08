import { Check, X } from "lucide-react";
import { Caption, Heading, Lede, Text } from "../typography";
import type { Photo } from "../lib/types";
import PhotoFrame, { type PhotoAspect } from "./PhotoFrame";

export type ImageRule = {
  title: string;
  note: string;
  photo: Photo;
  /** Words set over the photo on a navy scrim, for the scrim rule only. */
  scrimText?: string;
};

export type ImageCrop = { ratio: Extract<PhotoAspect, "4/3" | "16/9" | "3/4">; label: string; use: string };

export type ImageDirectionContent = {
  doTitle: string;
  dos: readonly ImageRule[];
  dontTitle: string;
  donts: readonly ImageRule[];
  cropTitle: string;
  cropText: string;
  cropPhoto: Photo;
  crops: readonly ImageCrop[];
};

export type ImageDirectionProps = { content: ImageDirectionContent };

/** Row one has two wide tiles, row two has three, so no tile is ever alone. */
const doSpan = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2"] as const;
const dontSpan = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-3", "lg:col-span-3"] as const;

function Rule({ rule, mark, span, aspect }: { rule: ImageRule; mark: "do" | "dont"; span: string; aspect: PhotoAspect }) {
  const Icon = mark === "do" ? Check : X;
  return (
    <li className={`flex min-w-0 flex-col gap-4 ${span}`}>
      <PhotoFrame photo={rule.photo} aspect={aspect} sizes="(min-width: 1024px) 460px, (min-width: 768px) 50vw, 100vw">
        {rule.scrimText ? (
          <div data-ground="navy" className="absolute inset-0 flex items-end bg-navy/62 p-6">
            <p className="text-panel text-paper">{rule.scrimText}</p>
          </div>
        ) : null}
      </PhotoFrame>
      <div className="flex items-start gap-3">
        <Icon size={20} strokeWidth={2} aria-hidden="true" focusable="false" className={mark === "do" ? "mt-px shrink-0 text-neutral-900" : "mt-px shrink-0 text-neutral-600"} />
        <div className="flex min-w-0 flex-col">
          <Text weight="semibold">{rule.title}</Text>
          <Caption>{rule.note}</Caption>
        </div>
      </div>
    </li>
  );
}

/**
 * The photography rules as a visual board: what to shoot, what to avoid
 * (each avoided habit is shown with the right photograph and a caption of
 * what not to do), and the three Whale crop ratios (4:3, 16:9, 3:4) as masks on one photograph.
 * Server component.
 */
export default function ImageDirection({ content }: ImageDirectionProps) {
  const c = content;
  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-8">
        <Heading level={4}>{c.doTitle}</Heading>
        <ul className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-6">
          {c.dos.map((rule, i) => (
            <Rule key={rule.title} rule={rule} mark="do" span={i === c.dos.length - 1 ? `md:col-span-2 ${doSpan[i]}` : (doSpan[i] ?? "")} aspect="4/3" />
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-8 border-t border-neutral-150 pt-12">
        <Heading level={4}>{c.dontTitle}</Heading>
        <ul className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-6">
          {c.donts.map((rule, i) => (
            <Rule key={rule.title} rule={rule} mark="dont" span={dontSpan[i] ?? ""} aspect="4/3" />
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-8 border-t border-neutral-150 pt-12">
        <div className="flex flex-col gap-4">
          <Heading level={4}>{c.cropTitle}</Heading>
          <Lede>{c.cropText}</Lede>
        </div>
        <ul className="grid grid-cols-1 items-start gap-6 md:grid-cols-3">
          {c.crops.map((crop) => (
            <li key={crop.ratio} className="flex min-w-0 flex-col gap-4">
              <PhotoFrame photo={c.cropPhoto} aspect={crop.ratio} sizes="(min-width: 768px) 300px, 100vw" decorative />
              <div className="flex flex-col">
                <Text weight="semibold" tabular>{crop.label}</Text>
                <Caption>{crop.use}</Caption>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
