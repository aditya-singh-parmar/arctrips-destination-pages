import type { ElementType, ReactNode } from "react";

type Size = "body" | "small";
/** `hint` is the quiet meta ink: neutral-600, and neutral-500 in the host scope. `strong` is neutral-700 for a name or a label. `accent` is azure-800. `success`, `warning` and `error` colour a status line: pair them with an icon and a word. */
type Tone = "default" | "muted" | "navy" | "hint" | "onNavy" | "strong" | "accent" | "success" | "warning" | "error";
type Weight = "regular" | "medium" | "semibold";

export type TextProps = {
  children: ReactNode;
  as?: "p" | "span" | "div";
  size?: Size;
  tone?: Tone;
  weight?: Weight;
  /** Cap the line at 768px, the reading column. */
  measure?: boolean;
  /** Equal-width digits, for prices, dates and counts. */
  tabular?: boolean;
  /** A one-line label: the line height is the font's own (`normal` in the host scope) instead of the paragraph rhythm. The tones `strong` and `accent` imply it. */
  single?: boolean;
  id?: string;
  /** Tighten the line height to 1.375 (about 23px at body size), for a row title that sits beside an icon or a control. */
  tight?: boolean;
};

/** small is 14px / 20px at weight 400, Whale's text-sm. */
const sizeClass: Record<Size, string> = { body: "text-body", small: "text-control" };
/** Regular running text reads the content colour. A weighted line is a name, a label or an amount, so it reads the heading colour. The two are one ink outside the host scope. */
const toneClass: Record<Tone, string> = {
  default: "text-content",
  muted: "text-neutral-600",
  navy: "text-navy",
  hint: "text-hint",
  onNavy: "text-paper",
  strong: "text-neutral-700",
  accent: "text-azure-800",
  success: "text-success-700",
  warning: "text-warning-700",
  error: "text-error-700",
};
const toneWeighted: Record<Tone, string> = { ...toneClass, default: "text-heading" };
const weightClass: Record<Weight, string> = { regular: "font-normal", medium: "font-medium", semibold: "font-semibold" };

export default function Text({
  children,
  as = "p",
  size = "body",
  tone = "default",
  weight = "regular",
  measure = false,
  tabular = false,
  single = false,
  id,
  tight = false,
}: TextProps) {
  const Tag: ElementType = as;
  const oneLine = single || tone === "strong" || tone === "accent";
  const classes = [sizeClass[size], weight === "regular" ? toneClass[tone] : toneWeighted[tone], weightClass[weight], oneLine ? "leading-ctrl" : "", measure ? "max-w-3xl" : "", tabular ? "tabular-nums" : "", tight ? "leading-snug" : ""]
    .filter(Boolean)
    .join(" ");
  return <Tag id={id} className={classes}>{children}</Tag>;
}
