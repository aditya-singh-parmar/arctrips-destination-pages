import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import Button from "./Button";
import SmartLink from "./SmartLink";

type Tone = "default" | "onNavy";
type Size = "sm" | "md";

export type ArrowLinkProps = {
  href: string;
  children: ReactNode;
  tone?: Tone;
  /** md is 17px, sm is 14px, both at weight 500. */
  size?: Size;
  /** `text` is the underlined link. `pill` renders the outline Button with the arrow in its end slot, for a see all action. */
  appearance?: "text" | "pill";
};

const base =
  "group inline-flex min-h-tap items-center gap-2 rounded-control font-medium underline underline-offset-4 transition-colors duration-200 ease-arc focus-visible:outline-2 focus-visible:outline-offset-0";

const toneClass: Record<Tone, string> = {
  default: "text-azure-600 hover:text-azure-700 active:text-azure-800 focus-visible:outline-azure-600",
  onNavy: "text-azure-250 hover:text-paper active:text-azure-300 focus-visible:outline-azure-300",
};

const sizeClass: Record<Size, string> = { sm: "text-control", md: "text-body" };

export default function ArrowLink({ href, children, tone = "default", size = "md", appearance = "text" }: ArrowLinkProps) {
  if (appearance === "pill") {
    return (
      <Button href={href} variant={tone === "onNavy" ? "onNavy" : "outline"} iconEnd={ArrowRight}>
        {children}
      </Button>
    );
  }
  return (
    <SmartLink href={href} className={[base, toneClass[tone], sizeClass[size]].join(" ")}>
      {children}
      <ArrowRight
        size={16}
        strokeWidth={2}
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 ease-arc motion-safe:group-hover:translate-x-0.5"
      />
    </SmartLink>
  );
}
