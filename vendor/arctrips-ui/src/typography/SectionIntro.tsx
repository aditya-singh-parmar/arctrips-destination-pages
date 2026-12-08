import type { ReactNode } from "react";
import Heading from "./Heading";
import Lede from "./Lede";

type Tone = "default" | "onNavy";

export type SectionIntroProps = {
  heading: string;
  lede?: string;
  /** 1 renders the product page h1 (hero size, a 768px header), 2 a section h2, 3 a panel h3. */
  level?: 1 | 2 | 3;
  /** Goes on the heading, for aria-labelledby. */
  id?: string;
  align?: "start" | "center";
  tone?: Tone;
  actions?: ReactNode;
  /** `p` renders the level 1 heading as a paragraph, for a specimen under a page that already has its h1. */
  headingAs?: "p";
};

/**
 * The section opener: a heading, an optional lede and optional actions in one
 * spacing rhythm. Level 1 is the Whale page header: a hero h1 and a lead,
 * 12px apart, in a 768px column. Levels 2 and 3 put a 17px lead 16px under the
 * heading, 448px wide. Server component.
 */
export default function SectionIntro({ heading, lede, level = 2, id, align = "start", tone = "default", actions, headingAs }: SectionIntroProps) {
  const centered = align === "center";
  const headingTone = tone === "onNavy" ? "paper" : "ink";
  const leadTone = tone === "onNavy" ? "text-paper" : "text-neutral-600";
  return (
    <div className={["flex flex-col gap-8", level === 1 ? (centered ? "mx-auto max-w-3xl" : "max-w-3xl") : "", centered ? "items-center text-center" : ""].filter(Boolean).join(" ")}>
      <div className={["flex flex-col", level === 1 ? "gap-3" : "gap-4", centered ? "items-center" : ""].filter(Boolean).join(" ")}>
        {level === 1 ? (
          <Heading level={1} size="hero" tone={headingTone} id={id} as={headingAs}>{heading}</Heading>
        ) : (
          <Heading level={level === 3 ? 3 : 2} size={level === 3 ? "panel" : "section"} tone={headingTone} id={id}>
            {heading}
          </Heading>
        )}
        {lede ? (
          level === 1 ? (
            <Lede tone={tone} align={align} measure="wide">
              {lede}
            </Lede>
          ) : (
            <p className={["text-body max-w-md", leadTone, centered ? "mx-auto" : ""].filter(Boolean).join(" ")}>{lede}</p>
          )
        ) : null}
      </div>
      {actions ? <div className={["flex flex-wrap gap-3", centered ? "justify-center" : ""].filter(Boolean).join(" ")}>{actions}</div> : null}
    </div>
  );
}
