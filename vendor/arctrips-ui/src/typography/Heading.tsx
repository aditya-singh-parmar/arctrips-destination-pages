import type { ReactNode } from "react";

type Tone = "ink" | "navy" | "paper";
/** hero is the product page h1. title-lg, title and subtitle are the product tiers. section and panel are the landing tiers. */
type Size = "hero" | "title-lg" | "title" | "subtitle" | "section" | "panel";

type Common = {
  children: ReactNode;
  /** `hero` only. `compact` steps the page title down below 1024px (34px on the host scale) and returns to hero from there. `stage` is 24px on a 32px line below 768px and the hero tier from there (the wizard question). Default: no step. */
  step?: "compact" | "stage";
  /** `hero` only. `none` is a line height of 1, for a numeral such as a score. */
  leading?: "none";
  /** `ink` is the default. `navy` and `paper` are set by the call site. */
  tone?: Tone;
  /** `p` keeps the heading's look on a paragraph, for a specimen under a page that already has its h1. */
  as?: "p";
  id?: string;
};

/**
 * Level 1 is the product page h1: hero by default, title-lg for a listing on
 * its own page. A landing page h1 is Display. Level 4 is always panel size.
 */
export type HeadingProps =
  | (Common & { level: 1; size?: "hero" | "title-lg" | "title" })
  | (Common & { level: 2 | 3; size?: Size })
  | (Common & { level: 4; size?: "panel" });

const sizeClass: Record<Size, string> = {
  hero: "text-hero",
  "title-lg": "text-title-lg font-bold",
  title: "text-title font-heading",
  subtitle: "text-subtitle font-heading",
  section: "text-section",
  panel: "text-panel",
};

const toneClass: Record<Tone, string> = { ink: "text-heading", navy: "text-navy", paper: "text-paper" };

export default function Heading(props: HeadingProps) {
  const { level, children, tone = "ink", id } = props;
  const size: Size = props.size ?? (level === 1 ? "hero" : level === 2 ? "section" : "panel");
  // A level 1 title is a single line label on the host scale: the font's own line height.
  const single = level === 1 && size === "title" ? "leading-ctrl" : "";
  const hero = size === "hero";
  const step = hero && props.step === "compact" ? "text-hero-compact lg:text-hero" : hero && props.step === "stage" ? "text-hero-stage md:text-hero" : sizeClass[size];
  const classes = [step, hero && props.leading === "none" ? "leading-none" : "", single, toneClass[tone]].filter(Boolean).join(" ");
  if (props.as === "p") return <p id={id} className={classes}>{children}</p>;
  if (level === 1) return <h1 id={id} className={classes}>{children}</h1>;
  if (level === 2) return <h2 id={id} className={classes}>{children}</h2>;
  if (level === 3) return <h3 id={id} className={classes}>{children}</h3>;
  return <h4 id={id} className={classes}>{children}</h4>;
}
