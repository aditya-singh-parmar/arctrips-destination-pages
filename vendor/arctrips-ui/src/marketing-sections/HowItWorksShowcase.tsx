import Image from "next/image";
import type { ReactNode } from "react";
import type { Photo } from "../lib/types";
import { Heading, Text } from "../typography";

export type ShowcaseStep = {
  title: string;
  body: string;
  /** What the step looks like in the product: a real card, a booking summary, a host. Shown as a picture only. */
  preview: ReactNode;
  /**
   * A photograph that fills the panel edge to edge. The preview then floats on it, small, at the foot of the panel,
   * whole and never cropped.
   */
  photo?: Photo;
};

const columns = { 3: "@4xl:grid-cols-3", 4: "@4xl:grid-cols-4" } as const;
const tints = ["bg-azure-100", "bg-ocean-100", "bg-neutral-100", "bg-azure-200"] as const;

/**
 * The steps of HowItWorks as a row of equal cards. Each opens with a tinted panel of one fixed ratio holding the step
 * as it looks in the product: the real component, inset from the top and the sides and cropped where it runs off the
 * panel's foot, so every card is the same height whatever the preview. Under the panel, the step number, the title
 * and one line. The preview is a picture: it takes no focus and no clicks (inert), and the words carry the step.
 * Narrower than the 4xl container width the cards stack. Server component.
 */
export default function HowItWorksShowcase({ steps }: { steps: readonly ShowcaseStep[] }) {
  return (
    <ol className={`grid grid-cols-1 gap-6 @xl:grid-cols-2 ${columns[steps.length === 4 ? 4 : 3]}`}>
      {steps.map((step, index) => (
        <li key={step.title} className="flex min-w-0 flex-col overflow-hidden rounded-card bg-paper shadow-lift">
          {step.photo ? (
            <div className="relative aspect-4/3 overflow-hidden bg-neutral-100">
              <Image
                src={step.photo.src}
                alt={step.photo.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
              <div aria-hidden="true" inert className="absolute inset-x-4 bottom-4 flex @4xl:inset-x-6 @4xl:bottom-6">
                <div className="max-w-full">{step.preview}</div>
              </div>
            </div>
          ) : (
            <div aria-hidden="true" className={`relative aspect-4/3 overflow-hidden ${tints[index % tints.length]}`}>
              <div inert className="absolute inset-x-6 top-6 @4xl:inset-x-8 @4xl:top-8">
                {step.preview}
              </div>
            </div>
          )}
          <div className="flex flex-col gap-3 p-6">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-azure-600 text-control font-semibold tabular-nums text-paper"
              >
                {index + 1}
              </span>
              <Heading level={3}>
                <span className="sr-only">{`Step ${index + 1}: `}</span>
                {step.title}
              </Heading>
            </div>
            <Text tone="muted">{step.body}</Text>
          </div>
        </li>
      ))}
    </ol>
  );
}
