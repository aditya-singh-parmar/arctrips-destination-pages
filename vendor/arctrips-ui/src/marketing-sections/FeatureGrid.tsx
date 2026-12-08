import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import { PhotoFrame } from "../brand";
import { Card } from "../data-display";
import { Section, Stack } from "../layout-and-surfaces";
import { Heading, SectionIntro, Text } from "../typography";
import type { Photo } from "../lib/types";

export type Feature = {
  /** The line icon. Not used by the pillars variant. */
  icon?: LucideIcon;
  title: string;
  body: string;
  /** The large letter or numeral of the pillars variant, for example A, R and C. Hidden from assistive tech. */
  mark?: string;
  /** Cards variant: a photograph on top of the card, in place of the icon. */
  photo?: Photo;
};

export type FeatureGridProps = {
  heading: string;
  lede?: string;
  /** Three to six features. */
  features: readonly Feature[];
  /** cards puts each feature on a hairline card. open sets them in columns under a hairline. pillars sets a large letter beside a vertical rule, then the title and text. */
  variant?: "cards" | "open" | "pillars";
  ground?: "paper" | "sunken";
  /** Pillars variant: a photograph beside the heading and the pillars, which then stack in one column. */
  photo?: Photo;
};

/**
 * Three to six reasons: an ocean line icon on a soft ocean disc, a short
 * title and a sentence. Cards are the default, on a quiet ground. Open
 * columns keep the words alone. Server component.
 */
export default function FeatureGrid({ heading, lede, features, variant = "cards", ground = "sunken", photo }: FeatureGridProps) {
  const id = useId();
  const four = features.length === 4;
  const cards = variant === "cards";
  const columns = four ? "@xl:grid-cols-2 @5xl:grid-cols-4" : cards ? "@xl:grid-cols-2 @3xl:grid-cols-3" : "@3xl:grid-cols-3";
  if (variant === "pillars" && photo) {
    return (
      <Section ground={ground} labelledBy={id}>
        <div className="@container">
          <div className="grid grid-cols-1 items-center gap-12 @4xl:grid-cols-12">
            <Stack gap={12} className="@4xl:col-span-7">
              <SectionIntro heading={heading} lede={lede} id={id} />
              <ul className="flex flex-col gap-8">
                {features.map(({ title, body, mark }) => (
                  <li key={title} className="flex items-start gap-6">
                    <span aria-hidden="true" className="inline-flex size-16 shrink-0 items-center justify-center rounded-card bg-azure-100 text-hero text-azure-600">
                      {mark}
                    </span>
                    <div className="flex min-w-0 flex-col gap-2 pt-1">
                      <Heading level={3}>{title}</Heading>
                      <Text tone="muted">{body}</Text>
                    </div>
                  </li>
                ))}
              </ul>
            </Stack>
            <div className="@4xl:col-span-5">
              <PhotoFrame photo={photo} aspect="3/4" sizes="(min-width: 1024px) 40vw, 100vw" lifted />
            </div>
          </div>
        </div>
      </Section>
    );
  }

  if (variant === "pillars") {
    return (
      <Section ground={ground} labelledBy={id}>
        <div className="@container">
          <Stack gap={12}>
            <SectionIntro heading={heading} lede={lede} id={id} />
            <ul className="grid grid-cols-1 gap-12 @3xl:grid-cols-3">
              {features.map(({ title, body, mark }) => (
                <li key={title} className="flex gap-6">
                  <span aria-hidden="true" className="text-display text-azure-600">
                    {mark}
                  </span>
                  <span aria-hidden="true" className="w-px shrink-0 self-stretch bg-neutral-150" />
                  <div className="flex min-w-0 flex-col gap-2">
                    <Heading level={3}>{title}</Heading>
                    <Text tone="muted">{body}</Text>
                  </div>
                </li>
              ))}
            </ul>
          </Stack>
        </div>
      </Section>
    );
  }

  const itemClass = cards ? "flex h-full flex-col gap-3 rounded-card border border-neutral-150 bg-paper p-6" : "flex flex-col gap-4 border-t border-neutral-150 pt-6";
  return (
    <Section ground={ground} labelledBy={id}>
      <div className="@container">
        <Stack gap={12}>
          <SectionIntro heading={heading} lede={lede} id={id} />
          <ul className={`grid grid-cols-1 ${cards ? "items-stretch gap-6" : "items-start gap-x-8 gap-y-12"} ${columns}`}>
            {features.map(({ icon: Icon, title, body, photo: featurePhoto }) =>
              cards && featurePhoto ? (
                <li key={title} className="flex min-w-0">
                  <Card variant="lifted" media={{ photo: featurePhoto, aspect: "4/3", sizes: "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" }} className="w-full">
                    <div className="flex flex-col gap-2">
                      <Heading level={3}>{title}</Heading>
                      <Text tone="muted">{body}</Text>
                    </div>
                  </Card>
                </li>
              ) : (
              <li key={title} className={itemClass}>
                {Icon ? (
                  <span aria-hidden="true" className="inline-flex size-12 items-center justify-center rounded-full bg-ocean-100 text-ocean-800">
                    <Icon size={24} strokeWidth={2} />
                  </span>
                ) : null}
                <div className="flex flex-col gap-2">
                  <Heading level={3}>{title}</Heading>
                  <Text tone="muted">{body}</Text>
                </div>
              </li>
              ),
            )}
          </ul>
        </Stack>
      </div>
    </Section>
  );
}
