import { ArrowLeft, ChevronLeft } from "lucide-react";
import SmartLink from "./SmartLink";

type Tone = "default" | "onNavy";

export type BackLinkProps = {
  /** Always a real path. There is no history.back() here. */
  href: string;
  children?: string;
  tone?: Tone;
  /** `pill` is the ghost pill with an arrow. `quiet` is a 14px muted line with a chevron, for form page headers. */
  appearance?: "pill" | "quiet";
};

const pill = "inline-flex min-h-tap w-fit items-center gap-2 rounded-full px-4 text-control font-medium transition-colors duration-200 ease-arc";
const quiet = "inline-flex min-h-tap w-fit items-center gap-1 rounded-control text-control font-medium transition-colors duration-200 ease-arc focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-azure-600";

const pillTone: Record<Tone, string> = {
  default: "text-neutral-900 hover:bg-neutral-50 active:bg-neutral-100",
  onNavy: "text-paper hover:bg-azure-800 active:bg-azure-700",
};

const quietTone: Record<Tone, string> = {
  default: "text-neutral-600 hover:text-neutral-900",
  onNavy: "text-azure-250 hover:text-paper",
};

export default function BackLink({ href, children = "Back", tone = "default", appearance = "pill" }: BackLinkProps) {
  const Arrow = appearance === "quiet" ? ChevronLeft : ArrowLeft;
  return (
    <SmartLink href={href} className={appearance === "quiet" ? [quiet, quietTone[tone]].join(" ") : [pill, pillTone[tone]].join(" ")}>
      <Arrow size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      {children}
    </SmartLink>
  );
}
