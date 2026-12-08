import { useId } from "react";
import { TextLink } from "../buttons-and-links";
import { Accordion } from "../data-display";
import { Section, Stack } from "../layout-and-surfaces";
import { SectionIntro, Text } from "../typography";

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export type FaqSectionProps = {
  heading: string;
  items: readonly FaqItem[];
  /** Where "Message the ArcTrips team" goes. Leave it out to drop the line. */
  contactHref?: string;
  /** Adds FAQPage structured data built from the same items. */
  schema?: boolean;
  /** The line above the contact link. */
  contactLine?: string;
  contactLabel?: string;
};

/** Escapes "<" so the JSON can never close its own script tag. */
function faqJsonLd(items: readonly FaqItem[]): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Common questions with short answers and a way to ask more. Server component. */
export default function FaqSection({
  heading,
  items,
  contactHref,
  schema = true,
  contactLine = "Still wondering about something?",
  contactLabel = "Message the ArcTrips team",
}: FaqSectionProps) {
  const id = useId();
  return (
    <Section labelledBy={id}>
      <div className="@container">
        <div className="grid grid-cols-1 gap-12 @4xl:grid-cols-3">
          <div className="min-w-0 @4xl:sticky @4xl:top-24 @4xl:self-start">
            <Stack gap={8}>
              <SectionIntro heading={heading} id={id} />
              {contactHref ? (
                <Stack gap={1}>
                  <Text tone="muted">{contactLine}</Text>
                  <div>
                    <TextLink href={contactHref}>{contactLabel}</TextLink>
                  </div>
                </Stack>
              ) : null}
            </Stack>
          </div>
          <div className="min-w-0 @4xl:col-span-2">
            <Accordion single={false} headingLevel={3} items={items.map((item) => ({ id: item.id, title: item.question, content: item.answer }))} />
          </div>
        </div>
      </div>
      {schema ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(items) }} /> : null}
    </Section>
  );
}
