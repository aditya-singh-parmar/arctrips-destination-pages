import { Check, X } from "lucide-react";
import Image from "next/image";
import Logo from "../foundations/Logo";
import { Caption, Heading, Lede, Text } from "../typography";
import type { Photo } from "../lib/types";
import PhotoFrame from "./PhotoFrame";

export type BrandPillar = {
  name: string;
  line: string;
  photo: Photo;
};

export type BrandEssenceContent = {
  /** The mission, set as the lede on the cover. */
  mission: string;
  belief: { title: string; text: string };
  vision: { title: string; text: string };
  pillars: { title: string; intro: string; items: readonly BrandPillar[] };
  personality: { title: string; isTitle: string; isNotTitle: string; is: readonly string[]; isNot: readonly string[] };
  archetype: { title: string; primary: string; secondary: string; line: string; audience: string };
  feeling: { title: string; quotes: readonly string[] };
  /** The closing statement: the final test every design decision has to pass. */
  finalTest: readonly string[];
};

export type BrandEssenceProps = {
  /** The brand promise, set large on the cover. Leave it out and the cover carries the lockup and the mission only. */
  tagline?: string;
  /** The cover photograph, shown under a navy scrim. */
  photo: Photo;
  content: BrandEssenceContent;
};

/**
 * The brand idea as a calm sequence: a cover with the mark and the promise,
 * the belief and the vision, the three principles the name spells, what the
 * brand is and is not, the archetype and the feeling it leaves, and the final
 * test. Server component.
 */
export default function BrandEssence({ tagline, photo, content }: BrandEssenceProps) {
  const c = content;
  return (
    <div className="flex flex-col gap-16">
      {/* Cover */}
      <div data-ground="navy" className="relative isolate overflow-hidden rounded-card bg-navy">
        <Image src={photo.src} alt="" fill sizes="(min-width: 1024px) 900px, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative flex min-h-96 flex-col justify-between gap-16 p-6 md:min-h-128 md:p-12">
          <Logo variant="lockup" colourway="white" size="lg" />
          <div className="flex flex-col gap-6">
            {tagline ? <p className="text-display text-balance text-paper">{tagline}</p> : null}
            <Lede tone="onNavy">{c.mission}</Lede>
          </div>
        </div>
      </div>

      {/* Belief and vision */}
      <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Heading level={4}>{c.belief.title}</Heading>
          <p className="text-section text-neutral-900">{c.belief.text}</p>
        </div>
        <div className="flex flex-col gap-4">
          <Heading level={4}>{c.vision.title}</Heading>
          <Lede>{c.vision.text}</Lede>
        </div>
      </div>

      {/* The three principles */}
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <Heading level={4}>{c.pillars.title}</Heading>
          <Lede>{c.pillars.intro}</Lede>
        </div>
        <ul className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {c.pillars.items.map((p) => (
            <li key={p.name} className="flex min-w-0 flex-col gap-4">
              <PhotoFrame photo={p.photo} aspect="4/3" sizes="(min-width: 768px) 300px, 100vw" />
              <Heading level={4}>{p.name}</Heading>
              <Text>{p.line}</Text>
            </li>
          ))}
        </ul>
      </div>

      {/* Personality */}
      <div className="flex flex-col gap-8 border-t border-neutral-150 pt-12">
        <Heading level={4}>{c.personality.title}</Heading>
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Text weight="semibold">{c.personality.isTitle}</Text>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
              {c.personality.is.map((word) => (
                <li key={word} className="flex items-center gap-2 text-neutral-900">
                  <Check size={16} strokeWidth={2} aria-hidden="true" focusable="false" className="shrink-0" />
                  <span className="text-body">{word}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-4">
            <Text weight="semibold">{c.personality.isNotTitle}</Text>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
              {c.personality.isNot.map((word) => (
                <li key={word} className="flex items-center gap-2 text-neutral-600">
                  <X size={16} strokeWidth={2} aria-hidden="true" focusable="false" className="shrink-0" />
                  <span className="text-body">{word}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Archetype */}
      <div className="grid grid-cols-1 gap-12 border-t border-neutral-150 pt-12 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Heading level={4}>{c.archetype.title}</Heading>
          <p className="text-section text-neutral-900">{c.archetype.primary}</p>
          <Text tone="muted">{c.archetype.secondary}</Text>
        </div>
        <div className="flex flex-col gap-4">
          <Lede>{c.archetype.line}</Lede>
          <Caption>{c.archetype.audience}</Caption>
        </div>
      </div>

      {/* The feeling */}
      <div data-ground="navy" className="flex flex-col gap-8 rounded-card bg-navy p-6 md:p-12">
        <Heading level={4} tone="paper">{c.feeling.title}</Heading>
        <ul className="flex flex-col gap-3">
          {c.feeling.quotes.map((q) => (
            <li key={q} className="text-panel text-paper">
              <span aria-hidden="true" className="text-azure-250">“</span>
              {q}
              <span aria-hidden="true" className="text-azure-250">”</span>
            </li>
          ))}
        </ul>
      </div>

      {/* The final test */}
      <div className="flex flex-col gap-4 border-t border-neutral-150 pt-12">
        {c.finalTest.map((line) => (
          <p key={line} className="text-section text-neutral-900">{line}</p>
        ))}
      </div>
    </div>
  );
}
