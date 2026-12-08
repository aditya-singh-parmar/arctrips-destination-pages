import { ExternalLink, LoaderCircle, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { linkKind, newTabNotice } from "./href";
import SmartLink from "./SmartLink";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "destructiveSolid"
  | "ink"
  | "onNavy"
  | "onMedia"
  | "link"
  | "commit"
  | "browse"
  | "search";
export type ButtonSize = "xs" | "sm" | "control" | "md" | "lg";
export type ButtonPreview = "hover" | "active" | "focus";

export type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  /** xs 24px, sm 32px, md 44px (the product default), lg 56px (hero, full width below 640px). */
  size?: ButtonSize;
  /** "/" and "#" paths render next/link, http links open in a new tab, no href renders a button. */
  href?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  iconStart?: LucideIcon;
  iconEnd?: LucideIcon;
  /** The icon size in px. Default follows `size` (16 for control and md). */
  iconSize?: 12 | 14 | 16 | 20 | 24;
  /** `compact` sets 10px sides at any size, for a toolbar that must fit four buttons on a phone. Default `default`. */
  padding?: "default" | "compact";
  loading?: boolean;
  disabled?: boolean;
  /** Draws the invalid border and ring (aria-invalid). */
  invalid?: boolean;
  fullWidth?: boolean;
  ariaLabel?: string;
  /** Freezes hover, active or focus so a docs page can show it. Leave it out in product UI. */
  preview?: ButtonPreview;
};

/** Every variant keeps a 1px border so focus can turn it azure without moving the label. */
const base =
  "inline-flex items-center justify-center border font-medium whitespace-nowrap transition duration-200 ease-arc select-none outline-none aria-invalid:border-error-600 aria-invalid:ring-3 aria-invalid:ring-error-600/20";

/** A 1px push on press, on the transform only, so nothing around the button moves. */
const press = "motion-safe:active:translate-y-px";

/** xs and sm are 24 and 32px tall. Below md a pseudo element grows the hit area to 44px or more. */
const hitArea = "relative before:absolute before:inset-x-0 md:before:hidden";

const sizeClass: Record<ButtonSize, string> = {
  xs: `h-6 gap-1 px-2 text-control-sm ${hitArea} before:-inset-y-3`,
  sm: `h-8 gap-2 px-3 text-control ${hitArea} before:-inset-y-2`,
  control: "h-11 gap-2 px-4 text-control",
  md: "h-11 gap-2 px-button-x text-body leading-ctrl",
  lg: "h-14 gap-2 px-8 text-body leading-ctrl max-sm:w-full",
};

/** The same sizes with the sides swapped out, so a padding class never competes with the size's own. */
const compactSizeClass: Record<ButtonSize, string> = {
  xs: `h-6 gap-1 px-btn-compact-x text-control-sm ${hitArea} before:-inset-y-3`,
  sm: `h-8 gap-2 px-btn-compact-x text-control ${hitArea} before:-inset-y-2`,
  control: "h-11 gap-2 px-btn-compact-x text-control",
  md: "h-11 gap-2 px-btn-compact-x text-body leading-ctrl",
  lg: "h-14 gap-2 px-btn-compact-x text-body leading-ctrl max-sm:w-full",
};
/** The link variant at md: the host scope draws it square with 4px sides; elsewhere it is the pill it always was. */
const linkMd = "h-11 gap-2 px-btn-link-x text-body leading-ctrl";

const iconPx: Record<ButtonSize, 12 | 14 | 16> = { xs: 12, sm: 14, control: 16, md: 16, lg: 16 };

/** Colours at rest. Loading keeps these and drops hover and active. */
const restClass: Record<ButtonVariant, string> = {
  primary: "border-primary-line bg-azure-600 text-paper",
  secondary: "border-tint-line bg-azure-100 text-azure-800",
  outline: "border-outline-line bg-paper text-heading",
  ghost: "border-transparent text-heading",
  destructive: "border-transparent bg-error-100 text-error-700",
  destructiveSolid: "border-transparent bg-error-600 text-paper",
  ink: "border-transparent bg-navy text-paper",
  onNavy: "border-transparent bg-paper text-neutral-900",
  onMedia: "border-paper bg-transparent text-paper",
  link: "border-transparent text-azure-600 underline-offset-4",
  commit: "border-transparent bg-ocean-600 text-paper",
  browse: "border-transparent bg-azure-700 text-paper",
  search: "border-transparent bg-azure-deep text-paper",
};

/** The same hover grounds again as plain classes with ! so `preview` can freeze them. */
const previewClass: Record<ButtonVariant, { hover: string; active: string; focus: string }> = {
  primary: { hover: "bg-azure-600/80!", active: "bg-azure-600/80! translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
  secondary: { hover: "bg-azure-200!", active: "bg-azure-200! translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
  outline: { hover: "bg-neutral-50!", active: "bg-neutral-50! translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
  ghost: { hover: "bg-neutral-50!", active: "bg-neutral-50! translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
  destructive: { hover: "bg-error-600/20!", active: "bg-error-600/20! translate-y-px", focus: "border-error-600! ring-3 ring-error-600/25" },
  destructiveSolid: { hover: "bg-error-700!", active: "bg-error-700! translate-y-px", focus: "border-error-600! ring-3 ring-error-600/25" },
  ink: { hover: "bg-azure-800!", active: "bg-azure-800! translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
  onNavy: { hover: "bg-azure-100!", active: "bg-azure-200! translate-y-px", focus: "border-azure-300! ring-3 ring-azure-300/50" },
  onMedia: { hover: "bg-paper/10!", active: "bg-paper/20! translate-y-px", focus: "border-azure-300! ring-3 ring-azure-300/50" },
  link: { hover: "underline", active: "underline translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
  commit: { hover: "bg-ocean-700!", active: "bg-ocean-700! translate-y-px", focus: "border-ocean-600! ring-3 ring-ocean-600/50" },
  browse: { hover: "bg-azure-800!", active: "bg-azure-800! translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
  search: { hover: "bg-azure-deep/80!", active: "bg-azure-deep/80! translate-y-px", focus: "border-azure-600! ring-3 ring-azure-600/50" },
};

/** Live hover. Active is the 1px push only, as on Whale. */
const hoverClass: Record<ButtonVariant, string> = {
  primary: "hover:bg-azure-600/80",
  secondary: "hover:bg-azure-200",
  outline: "hover:bg-neutral-50",
  ghost: "hover:bg-neutral-50",
  destructive: "hover:bg-error-600/20",
  destructiveSolid: "hover:bg-error-700",
  ink: "hover:bg-azure-800",
  onNavy: "hover:bg-azure-100",
  onMedia: "hover:bg-paper/10",
  link: "hover:underline",
  commit: "hover:bg-ocean-700",
  browse: "hover:bg-azure-800",
  search: "hover:bg-azure-deep/80",
};

const focusClass: Record<ButtonVariant, string> = {
  primary: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
  secondary: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
  outline: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
  ghost: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
  destructive: "focus-visible:border-error-600 focus-visible:ring-3 focus-visible:ring-error-600/25",
  destructiveSolid: "focus-visible:border-error-600 focus-visible:ring-3 focus-visible:ring-error-600/25",
  ink: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
  onNavy: "focus-visible:border-azure-300 focus-visible:ring-3 focus-visible:ring-azure-300/50",
  onMedia: "focus-visible:border-azure-300 focus-visible:ring-3 focus-visible:ring-azure-300/50",
  link: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
  commit: "focus-visible:border-ocean-600 focus-visible:ring-3 focus-visible:ring-ocean-600/50",
  browse: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
  search: "focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  type = "button",
  onClick,
  iconStart: IconStart,
  iconEnd: IconEnd,
  iconSize: iconSizeProp,
  padding = "default",
  loading = false,
  disabled = false,
  invalid = false,
  fullWidth = false,
  ariaLabel,
  preview,
}: ButtonProps) {
  const iconSize = iconSizeProp ?? iconPx[size];
  const compact = padding === "compact";
  const linkShape = variant === "link" && size === "md" && !compact;
  const inert = disabled || loading;
  const external = Boolean(href) && linkKind(href ?? "") === "external" && !inert;
  // With an icon the spinner takes its place. Without one it sits over the
  // centre and the label is kept, transparent, so the width never changes.
  const overlaySpinner = loading && !IconStart;
  // Whale drops the padding on the icon side of the small sizes to 8px.
  const small = size === "xs" || size === "sm";
  const iconPad = compact ? "" : [small && IconStart ? "ps-2" : "", small && (IconEnd || external) ? "pe-2" : ""].filter(Boolean).join(" ");

  const live = [
    restClass[variant],
    hoverClass[variant],
    press,
    focusClass[variant],
    preview === "focus" ? previewClass[variant].focus : preview ? previewClass[variant][preview] : "",
  ]
    .filter(Boolean)
    .join(" ");

  const classes = [
    base,
    variant === "link" ? "rounded-btn-link" : "rounded-full",
    compact ? compactSizeClass[size] : linkShape ? linkMd : sizeClass[size],
    iconPad,
    disabled ? `${restClass[variant]} pointer-events-none opacity-50` : loading ? `${restClass[variant]} ${focusClass[variant]} cursor-progress ${preview === "focus" ? previewClass[variant].focus : ""}` : live,
    overlaySpinner ? "relative" : "",
    fullWidth ? "w-full" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const spinner = <LoaderCircle size={iconSize} strokeWidth={2} aria-hidden="true" className="shrink-0 animate-spin" />;

  const inner = (
    <>
      {IconStart ? loading ? spinner : <IconStart size={iconSize} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
      {children}
      {external ? (
        <>
          <ExternalLink size={iconSize} strokeWidth={2} aria-hidden="true" className="shrink-0" />
          <span className="sr-only">{newTabNotice}</span>
        </>
      ) : IconEnd ? (
        <IconEnd size={iconSize} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      ) : null}
    </>
  );

  const content = overlaySpinner ? (
    <>
      <span className="inline-flex items-center justify-center gap-2 opacity-0">{inner}</span>
      <span className="absolute inset-0 inline-flex items-center justify-center">{spinner}</span>
    </>
  ) : (
    inner
  );

  if (href) {
    if (inert) {
      return (
        <span role="link" aria-disabled="true" aria-busy={loading ? true : undefined} aria-label={ariaLabel} className={classes}>
          {content}
        </span>
      );
    }
    const label = external ? `${ariaLabel ?? ""} ${newTabNotice}`.trim() : ariaLabel;
    return (
      <SmartLink href={href} className={classes} ariaLabel={ariaLabel ? label : undefined}>
        {content}
      </SmartLink>
    );
  }

  return (
    <button
      type={loading ? "button" : type}
      disabled={disabled}
      aria-disabled={loading ? true : undefined}
      aria-busy={loading ? true : undefined}
      aria-invalid={invalid ? true : undefined}
      aria-label={ariaLabel}
      onClick={loading ? undefined : onClick}
      className={classes}
    >
      {content}
    </button>
  );
}
