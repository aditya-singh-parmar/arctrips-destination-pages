import { useId, type ReactNode } from "react";
import { Card } from "../data-display";
import { Section, Stack } from "../layout-and-surfaces";
import { Heading, SectionIntro, Text } from "../typography";
import type { Photo } from "../lib/types";
import HowItWorksShowcase from "./HowItWorksShowcase";

export type HowItWorksStep = {
  title: string;
  body: string;
  /** A photograph of the step. When every step has one, the steps are lifted cards with the photograph on top. */
  photo?: Photo;
  /** The showcase variant: what the step looks like in the product (a card, a price breakdown, a message). */
  preview?: ReactNode;
};

export type HowItWorksProps = {
  heading: string;
  /** Three or four steps. */
  steps: readonly HowItWorksStep[];
  ground?: "paper" | "sunken";
  /**
   * showcase sets the steps as a row of equal cards: a tinted panel with the step's preview (the step as it looks in
   * the product, cropped at the panel's foot, a picture only), then the number, title and line; every step needs a preview.
   */
  variant?: "row" | "showcase";
};

/**
 * Three or four steps in an ordered list. Each number is a navy marker on a
 * hairline that runs to the next step, so the row reads as a sequence and not
 * as a second feature grid. Server component.
 */
export default function HowItWorks({ heading, steps, ground = "paper", variant = "row" }: HowItWorksProps) {
  const id = useId();
  const three = steps.length === 3;
  const columns = three ? "@3xl:grid-cols-3" : "@3xl:grid-cols-2 @5xl:grid-cols-4";
  const track = three ? "@3xl:block" : "@5xl:block";
  if (variant === "showcase") {
    return (
      <Section ground={ground} labelledBy={id}>
        <div className="@container">
          <Stack gap={12}>
            <SectionIntro heading={heading} id={id} />
            <HowItWorksShowcase
              steps={steps.map((step) => ({ title: step.title, body: step.body, preview: step.preview ?? null, photo: step.photo }))}
            />
          </Stack>
        </div>
      </Section>
    );
  }

  if (steps.every((s) => s.photo)) {
    return (
      <Section ground={ground} labelledBy={id}>
        <div className="@container">
          <Stack gap={12}>
            <SectionIntro heading={heading} id={id} />
            <ol className={`grid grid-cols-1 items-stretch gap-6 ${columns}`}>
              {steps.map((step, index) => (
                <li key={step.title} className="flex min-w-0">
                  <Card
                    variant="lifted"
                    className="w-full"
                    media={{
                      photo: step.photo!,
                      aspect: "16/9",
                      sizes: "(min-width: 1024px) 33vw, 100vw",
                      badge: (
                        <span aria-hidden="true" className="inline-flex size-12 items-center justify-center rounded-full bg-navy text-subtitle font-semibold tabular-nums text-paper">
                          {index + 1}
                        </span>
                      ),
                    }}
                  >
                    <div className="flex flex-col gap-2">
                      <Heading level={3}>
                        <span className="sr-only">{`Step ${index + 1}: `}</span>
                        {step.title}
                      </Heading>
                      <Text tone="muted">{step.body}</Text>
                    </div>
                  </Card>
                </li>
              ))}
            </ol>
          </Stack>
        </div>
      </Section>
    );
  }

  return (
    <Section ground={ground} labelledBy={id}>
      <div className="@container">
        <Stack gap={12}>
          <SectionIntro heading={heading} id={id} />
          <ol className={`grid grid-cols-1 gap-x-8 gap-y-12 ${columns}`}>
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-6">
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-navy text-control font-semibold tabular-nums text-paper"
                  >
                    {index + 1}
                  </span>
                  {index < steps.length - 1 ? <span aria-hidden="true" className={`hidden h-px flex-1 bg-neutral-150 ${track}`} /> : null}
                </div>
                <div className="flex flex-col gap-2">
                  <Heading level={3}>{step.title}</Heading>
                  <Text tone="muted">{step.body}</Text>
                </div>
              </li>
            ))}
          </ol>
        </Stack>
      </div>
    </Section>
  );
}
