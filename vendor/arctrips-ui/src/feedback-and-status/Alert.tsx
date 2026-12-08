import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "../buttons-and-links";

/** critical is for a gone-away state such as a cancelled booking. error is the plain red-text alert. */
export type AlertTone = "info" | "success" | "warning" | "error" | "critical";

export type AlertProps = {
  tone: AlertTone;
  title: string;
  /** The body: one or two plain sentences. */
  children?: ReactNode;
  /** A ghost `Button size="sm"`. It sits top right from sm up and under the body below it. */
  action?: ReactNode;
  /** Adds a dismiss button. The parent removes the alert. */
  onDismiss?: () => void;
  /** Replaces the tone's glyph, for example the glyph of a booking status. */
  icon?: LucideIcon;
};

const toneMap: Record<AlertTone, { box: string; icon: LucideIcon; iconClass: string; titleClass: string; bodyClass: string }> = {
  info: { box: "border-neutral-150 bg-paper", icon: Info, iconClass: "text-neutral-900", titleClass: "text-neutral-900", bodyClass: "text-neutral-600" },
  success: { box: "border-transparent bg-ocean-100", icon: CircleCheck, iconClass: "text-ocean-800", titleClass: "text-ocean-800", bodyClass: "text-ocean-800" },
  warning: { box: "border-warning-fill bg-warning-100", icon: TriangleAlert, iconClass: "text-warning-700", titleClass: "text-warning-700", bodyClass: "text-warning-700" },
  error: { box: "border-neutral-150 bg-paper", icon: CircleAlert, iconClass: "text-error-600", titleClass: "text-error-600", bodyClass: "text-error-600" },
  critical: { box: "border-transparent bg-error-100", icon: CircleAlert, iconClass: "text-error-700", titleClass: "text-error-700", bodyClass: "text-error-700" },
};

/**
 * An inline message about the page or a form. The icon and the title carry
 * the tone, so colour is never the only signal. Error and critical announce as
 * an alert, the rest as a status. Server-compatible: onDismiss must come from a client parent.
 */
export default function Alert({ tone, title, children, action, onDismiss, icon }: AlertProps) {
  const t = toneMap[tone];
  const Icon = icon ?? t.icon;
  const loud = tone === "error" || tone === "critical";
  return (
    <div role={loud ? "alert" : "status"} className={["flex items-start gap-3 rounded-card border px-3 py-3", t.box].join(" ")}>
      <span className={["flex h-5 shrink-0 items-center", t.iconClass].join(" ")}>
        <Icon size={16} strokeWidth={2} aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <p className={["text-control font-medium", t.titleClass].join(" ")}>{title}</p>
          {children ? <div className={["text-control", t.bodyClass].join(" ")}>{children}</div> : null}
        </div>
        {action ? <div className="-ml-3 flex shrink-0 flex-wrap items-center gap-3 sm:-my-1 sm:ml-0 sm:-mr-2">{action}</div> : null}
      </div>
      {onDismiss ? (
        <span className="-my-2 -mr-2 shrink-0">
          <IconButton icon={X} label="Dismiss" size="sm" onClick={onDismiss} />
        </span>
      ) : null}
    </div>
  );
}
