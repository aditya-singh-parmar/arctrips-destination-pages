import type { ReactNode } from "react";

type Tone = "default" | "onNavy";

export type LedeProps = {
  children: ReactNode;
  tone?: Tone;
  align?: "start" | "center";
  /** `default` is 672px, the measure of a page lead (52ch in the host scope). `wide` is 768px, for a lead under a 768px page header. */
  measure?: "default" | "wide";
  /** `compact` steps the lede down below 1024px (16px on 25.6px in the host scope), to sit under a page title with `step="compact"`. */
  step?: "compact";
  id?: string;
};

const toneClass: Record<Tone, string> = { default: "text-neutral-600", onNavy: "text-paper" };
const alignClass = { start: "", center: "mx-auto text-center" } as const;
const measureClass = { default: "max-w-page-lede", wide: "max-w-3xl" } as const;

export default function Lede({ children, tone = "default", align = "start", measure = "default", step, id }: LedeProps) {
  return <p id={id} className={[step === "compact" ? "text-lede-compact lg:text-lede" : "text-lede", measureClass[measure], toneClass[tone], alignClass[align]].filter(Boolean).join(" ")}>{children}</p>;
}
