import { type LucideIcon } from "lucide-react";
import { linkKind, newTabNotice } from "./href";
import SmartLink from "./SmartLink";

/** `paper` is a ghost on a paper ground with 6px sides: the close button of a host dialog. */
export type IconButtonVariant = "outline" | "secondary" | "ghost" | "paper" | "onNavy" | "search";
export type IconButtonSize = "xs" | "sm" | "md";

export type IconButtonProps = {
  icon: LucideIcon;
  /** The accessible name. Required, because the button shows no text. */
  label: string;
  variant?: IconButtonVariant;
  /** md 44px (header and share controls), sm 32px, xs 24px. The search variant is always 48px. */
  size?: IconButtonSize;
  /** Set for a toggle. Renders aria-pressed; leave undefined for a plain button. */
  pressed?: boolean;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
};

const base =
  "inline-flex shrink-0 items-center justify-center rounded-full transition duration-200 ease-arc select-none outline-none";

/** A 1px push on press, on the transform only. */
const press = "motion-safe:active:translate-y-px";

/** xs and sm grow to a 44px hit area below md. */
const hitArea = "relative before:absolute md:before:hidden";

const sizeClass: Record<IconButtonSize, string> = { xs: `size-6 ${hitArea} before:-inset-3`, sm: `size-8 ${hitArea} before:-inset-2`, md: "size-11" };

const focusRing = "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50";

const restClass: Record<IconButtonVariant, string> = {
  outline: `border-neutral-150 bg-paper text-neutral-900 hover:bg-neutral-50 ${focusRing}`,
  secondary: `border-transparent bg-azure-100 text-azure-800 hover:bg-azure-200 ${focusRing}`,
  ghost: `border-transparent text-heading hover:bg-neutral-50 ${focusRing}`,
  paper: `border-transparent bg-paper px-bare-x text-heading hover:bg-neutral-50 ${focusRing}`,
  onNavy: "border-transparent text-paper hover:bg-azure-800 focus-visible:border-azure-300 focus-visible:ring-3 focus-visible:ring-azure-300/50",
  search: `border-transparent bg-azure-deep text-paper hover:bg-azure-deep/80 ${focusRing}`,
};

const pressedClass: Record<IconButtonVariant, string> = {
  outline: `border-neutral-200 bg-neutral-50 text-neutral-900 hover:bg-neutral-100 ${focusRing}`,
  secondary: `border-transparent bg-azure-200 text-azure-800 hover:bg-azure-250 ${focusRing}`,
  ghost: `border-transparent bg-neutral-50 text-heading hover:bg-neutral-100 ${focusRing}`,
  paper: `border-transparent bg-neutral-50 px-bare-x text-heading hover:bg-neutral-100 ${focusRing}`,
  onNavy: "border-transparent bg-azure-800 text-paper hover:bg-azure-700 focus-visible:border-azure-300 focus-visible:ring-3 focus-visible:ring-azure-300/50",
  search: `border-transparent bg-azure-deep/80 text-paper ${focusRing}`,
};

export default function IconButton({
  icon: Icon,
  label,
  variant = "ghost",
  size = "md",
  pressed,
  href,
  onClick,
  disabled = false,
  type = "button",
}: IconButtonProps) {
  const classes = [
    base,
    variant === "ghost" ? "border-ghost" : "border",
    variant === "search" ? "size-12" : sizeClass[size],
    disabled ? `${restClass[variant].split(" hover:")[0]} pointer-events-none opacity-50` : `${pressed ? pressedClass[variant] : restClass[variant]} ${press}`,
  ].join(" ");
  const icon = <Icon size={16} strokeWidth={2} aria-hidden="true" />;

  if (href) {
    if (disabled) {
      return (
        <span role="link" aria-label={label} aria-disabled="true" className={classes}>
          {icon}
        </span>
      );
    }
    const name = linkKind(href) === "external" ? `${label} ${newTabNotice}` : label;
    return (
      <SmartLink href={href} className={classes} ariaLabel={name}>
        {icon}
      </SmartLink>
    );
  }

  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={classes}
    >
      {icon}
    </button>
  );
}
