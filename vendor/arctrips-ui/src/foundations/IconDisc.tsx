import type { LucideIcon } from "lucide-react";

export type IconDiscSize = "sm" | "md" | "lg";
export type IconDiscTone = "azure" | "paper";

export type IconDiscProps = {
  icon: LucideIcon;
  /** sm 32px, md 44px (default), lg 56px. The glyph is 16, 20 and 24px. */
  size?: IconDiscSize;
  /** `azure` is azure-100 with an azure-700 glyph. `paper` is white on a lift shadow, for a disc that sits on an azure ground. */
  tone?: IconDiscTone;
};

const sizeClass: Record<IconDiscSize, string> = { sm: "size-8", md: "size-11", lg: "size-14" };
const glyphSize: Record<IconDiscSize, number> = { sm: 16, md: 20, lg: 24 };
const toneClass: Record<IconDiscTone, string> = { azure: "bg-azure-100 text-azure-700", paper: "bg-paper text-azure-700 shadow-lift" };

/** A circle that holds one decorative icon, beside a row title or above a drop zone. Hidden from assistive tech. Server component. */
export default function IconDisc({ icon: Glyph, size = "md", tone = "azure" }: IconDiscProps) {
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full ${sizeClass[size]} ${toneClass[tone]}`}>
      <Glyph size={glyphSize[size]} strokeWidth={2} focusable="false" />
    </span>
  );
}
