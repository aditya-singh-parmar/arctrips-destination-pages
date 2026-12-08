import type { ElementType, ReactNode } from "react";

type Tone = "ink" | "navy" | "paper";

export type DisplayProps = {
  children: ReactNode;
  /** `p` only for a display-size line under an existing h1, such as a docs specimen. */
  as?: "h1" | "p";
  /** `ink` is the default, as on Whale. `navy` is for a call site that wants the deep ground colour. `paper` goes on navy and photography. */
  tone?: Tone;
  /** Caps the headline at 576px, the width of a hero headline beside a photograph. */
  measure?: boolean;
  id?: string;
};

const toneClass: Record<Tone, string> = { ink: "text-heading", navy: "text-navy", paper: "text-paper" };

export default function Display({ children, as = "h1", tone = "ink", measure = false, id }: DisplayProps) {
  const Tag: ElementType = as;
  return (
    <Tag id={id} className={["text-display", toneClass[tone], measure ? "max-w-xl" : ""].filter(Boolean).join(" ")}>
      {children}
    </Tag>
  );
}
