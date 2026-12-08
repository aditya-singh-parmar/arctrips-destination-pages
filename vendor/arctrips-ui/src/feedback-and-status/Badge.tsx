import type { LucideIcon } from "lucide-react";
import { availabilityMeta, type StatusMeta } from "./status";
import type { Listing } from "../lib/types";

/** Kept for existing callers. There is one badge size now: 20px tall. */
export type BadgeSize = "sm" | "md";
export type BadgeEmphasis = "solid" | "outline";
export type StatusBadgeTone = "success" | "warning" | "error";
export type PlainBadgeTone = "neutral" | "ocean" | "brand" | "onPhoto" | "navy" | "outline";
export type BadgeTone = StatusBadgeTone | PlainBadgeTone;

/**
 * A status tone must carry an icon: colour is never the only signal. The
 * other tones may go without one.
 */
export type BadgeProps =
  | { tone: StatusBadgeTone; icon: LucideIcon; children: string; size?: BadgeSize; emphasis?: BadgeEmphasis; marker?: never }
  | { tone?: PlainBadgeTone; icon?: LucideIcon; children: string; size?: BadgeSize; emphasis?: BadgeEmphasis; marker?: never }
  | { tone?: "onPhoto"; icon?: never; children: string; size?: BadgeSize; emphasis?: "solid"; marker: number | string };

const base =
  "inline-flex h-badge-h items-center gap-1 rounded-full border-badge px-badge-x py-badge-y text-control font-medium whitespace-nowrap count-nums";

const toneClass: Record<BadgeTone, string> = {
  neutral: "border-badge-neutral-line bg-badge-neutral-ground text-badge-neutral-ink",
  ocean: "border-transparent bg-ocean-100 text-ocean-800",
  brand: "border-transparent bg-azure-100 text-azure-800",
  success: "border-transparent bg-success-100 text-success-700",
  warning: "border-transparent bg-warning-100 text-warning-700",
  error: "border-transparent bg-error-100 text-error-700",
  navy: "border-transparent bg-navy text-paper",
  outline: "border-azure-600 bg-paper text-azure-700",
  onPhoto: "border-transparent bg-paper text-neutral-900 shadow-lift",
};

/** The border an outline emphasis draws, in the tone's own colour. */
const outlineBorder: Record<BadgeTone, string> = {
  neutral: "border-neutral-200",
  ocean: "border-ocean-600",
  brand: "border-azure-600",
  success: "border-ocean-600",
  warning: "border-warning-fill",
  error: "border-error-600",
  navy: "border-navy",
  outline: "border-azure-600",
  onPhoto: "border-transparent",
};

function pill(tone: BadgeTone, emphasis: BadgeEmphasis, label: string, Icon?: LucideIcon) {
  const outlined = emphasis === "outline";
  return (
    <span className={[base, toneClass[tone], outlined ? outlineBorder[tone] : ""].filter(Boolean).join(" ")}>
      {Icon ? <Icon size={14} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
      {label}
    </span>
  );
}

/** The stage chip: a paper pill 32px tall, a 20px azure-600 circle with the number, a navy 14px label, the lift shadow. */
function stageChip(marker: number | string, label: string) {
  return (
    <span className="inline-flex min-h-8 items-center gap-2 rounded-full bg-paper px-3 py-1 text-control font-medium whitespace-nowrap text-navy shadow-lift">
      <span aria-hidden="true" className="inline-grid size-5 place-items-center rounded-full bg-azure-600 text-control-sm leading-none font-semibold text-paper">
        {marker}
      </span>
      {label}
    </span>
  );
}

/** A small pill label for a status or a tag. It labels; it never acts. With `marker` it is the numbered stage chip for a photo. Server component. */
export default function Badge(props: BadgeProps) {
  if (props.marker !== undefined) return stageChip(props.marker, props.children);
  const { tone = "neutral", icon, children, emphasis = "solid" } = props;
  return pill(tone, emphasis, children, icon);
}

/** A Badge from a `bookingStatusMeta` or `payoutStatusMeta` entry: tone, icon, word and emphasis together. */
export function StatusBadge({ meta }: { meta: StatusMeta; size?: BadgeSize }) {
  return pill(meta.tone, meta.emphasis ?? "solid", meta.label, meta.icon);
}

/** The season and availability badge for a listing. Renders nothing for an open listing. */
export function AvailabilityBadge({ listing }: { listing: Pick<Listing, "availability" | "nextOpen">; size?: BadgeSize }) {
  const meta = availabilityMeta(listing);
  if (!meta) return null;
  return pill(meta.tone, "solid", meta.label, meta.icon);
}
