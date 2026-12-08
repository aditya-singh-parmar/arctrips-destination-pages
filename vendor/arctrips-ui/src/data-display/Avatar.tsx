import Image from "next/image";
import type { Photo } from "../lib/types";

export type AvatarSize = "sm" | "md" | "lg" | "xl" | "profile" | "2xl";

export type AvatarProps = {
  name: string;
  photo?: Photo;
  /** sm 24px, md 32px (default), lg 40px, xl 44px, profile 56px (the person in a dialog header), 2xl 96px. */
  size?: AvatarSize;
  /** True when the name is written next to the avatar, so the avatar says nothing itself. */
  decorative?: boolean;
  /** A status dot at the bottom right, for example presence. */
  badge?: "primary" | "success";
  /** `default` follows the scope (neutral, azure inside the host scope). `group` is the azure-200 ground for a group thread. `solid` is the navy ground with white initials, for the account button. `invited` is the warning-100 ground with warning-700 initials, for someone who has not accepted yet. */
  tone?: "default" | "group" | "solid" | "invited";
  /** `square` is a 9px tile, for a listing thumbnail. Default "round". */
  shape?: "round" | "square";
  /** `caption` sets the initials at 12px in the host scope. Default follows the size. */
  text?: "default" | "caption";
};

const boxClass: Record<AvatarSize, string> = { sm: "size-6", md: "size-8", lg: "size-10", xl: "size-11", profile: "size-14", "2xl": "size-24" };
const textClass: Record<AvatarSize, string> = { sm: "text-control-sm", md: "text-control", lg: "text-control", xl: "text-control", profile: "text-title-lg", "2xl": "text-title-lg" };
const sizesAttr: Record<AvatarSize, string> = { sm: "24px", md: "32px", lg: "40px", xl: "44px", profile: "56px", "2xl": "96px" };
const dotClass: Record<AvatarSize, string> = { sm: "size-2", md: "size-2", lg: "size-2.5", xl: "size-2.5", profile: "size-3", "2xl": "size-3" };
const toneClass = { default: "bg-avatar-ground font-avatar text-avatar-ink", group: "bg-azure-200 font-semibold text-azure-800", solid: "bg-navy font-semibold text-paper", invited: "bg-warning-100 font-semibold text-warning-700" } as const;
const dotColour = { primary: "bg-azure-600", success: "bg-ocean-600" } as const;

/** First letters of the first and last word: "Mara Lindqvist" is "ML", "Priya" is "P". */
function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}

/** The inner hairline that keeps a pale photo or the muted ground from bleeding into the page. */
const innerRing = "after:pointer-events-none after:absolute after:inset-0 after:border after:border-neutral-150";
const ringShape = { round: "after:rounded-full", square: "after:rounded-control" } as const;
const fillShape = { round: "rounded-full", square: "rounded-control" } as const;

/** A person's photo or initials in a circle. Server component. */
export default function Avatar({ name, photo, size = "md", decorative = true, badge, tone = "default", shape = "round", text = "default" }: AvatarProps) {
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name };
  return (
    <span {...(photo ? {} : a11y)} className={`relative inline-flex shrink-0 select-none ${boxClass[size]}`}>
      <span className={`relative inline-flex size-full items-center justify-center overflow-hidden ${fillShape[shape]} ${toneClass[tone]} ${text === "caption" ? "text-chip" : textClass[size]} ${innerRing} ${ringShape[shape]}`}>
        {photo ? <Image src={photo.src} alt={decorative ? "" : name} fill sizes={sizesAttr[size]} className="object-cover" /> : initials(name)}
      </span>
      {badge ? <span aria-hidden="true" className={`absolute right-0 bottom-0 rounded-full ring-2 ring-paper ${dotClass[size]} ${dotColour[badge]}`} /> : null}
    </span>
  );
}

export type AvatarStackProps = {
  people: readonly { name: string; photo?: Photo }[];
  size?: Exclude<AvatarSize, "profile" | "2xl">;
  /** The most avatars drawn before the count. */
  max?: number;
  /** `caption` sets the initials and the count at 12px (host scope) instead of the control size. */
  initials?: "default" | "caption";
  /** Names the group for assistive tech, for example "Shared with 3 people". */
  label?: string;
};

const captionText = "text-chip";

const overlap: Record<Exclude<AvatarSize, "profile" | "2xl">, string> = { sm: "-space-x-1", md: "-space-x-2", lg: "-space-x-2", xl: "-space-x-2" };

/** Overlapping avatars with a count for the rest, each with a 2px paper ring. Server component. */
export function AvatarStack({ people, size = "md", max = 3, initials: initialsSize = "default", label }: AvatarStackProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <span role="group" aria-label={label ?? `${people.length} ${people.length === 1 ? "person" : "people"}: ${people.map((p) => p.name).join(", ")}`} className={`inline-flex items-center ${overlap[size]}`}>
      {shown.map((p) => (
        <span key={p.name} className="rounded-full ring-2 ring-paper">
          <Avatar name={p.name} photo={p.photo} size={size} decorative text={initialsSize} />
        </span>
      ))}
      {rest > 0 ? (
        <span aria-hidden="true" className={`relative inline-flex items-center justify-center rounded-full bg-avatar-ground font-avatar tabular-nums text-avatar-ink ring-2 ring-paper ${boxClass[size]} ${initialsSize === "caption" ? captionText : textClass[size]}`}>
          {`+${rest}`}
        </span>
      ) : null}
    </span>
  );
}
