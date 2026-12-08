import type { ElementType, ReactNode } from "react";

type Tone = "default" | "hint" | "onNavy";

export type CaptionProps = {
  children: ReactNode;
  as?: "p" | "span" | "figcaption";
  tone?: Tone;
  tabular?: boolean;
  id?: string;
};

const toneClass: Record<Tone, string> = { default: "text-neutral-600", hint: "text-hint", onNavy: "text-paper/80" };

export default function Caption({ children, as = "p", tone = "default", tabular = false, id }: CaptionProps) {
  const Tag: ElementType = as;
  return <Tag id={id} className={["text-control font-normal", toneClass[tone], tabular ? "tabular-nums" : ""].filter(Boolean).join(" ")}>{children}</Tag>;
}
