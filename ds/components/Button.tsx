import Link from "next/link";
import { ArrowRight, ArrowUpRight, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "../cx";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "inverse" | "inverseOutline";

const base =
  "group/btn inline-flex shrink-0 items-center justify-center gap-2 rounded-control text-center font-medium whitespace-normal select-none transition-[background-color,color,box-shadow,transform] duration-200 ease-out-expo active:translate-y-px aria-disabled:pointer-events-none aria-disabled:opacity-45 disabled:pointer-events-none disabled:opacity-45";

const SIZE = {
  md: "min-h-11 px-4 py-2 text-label",
  lg: "min-h-13 px-6 py-3 text-label",
};

const VARIANT: Record<ButtonVariant, string> = {
  /* The one action a screen leads with. */
  primary: "bg-azure-600 text-paper shadow-lift hover:bg-azure-700 active:bg-azure-800",
  /* Every other action. */
  secondary: "bg-paper text-neutral-900 ring-1 ring-neutral-200 ring-inset hover:bg-neutral-50 hover:ring-neutral-400",
  /* Inline, low emphasis. */
  quiet: "text-azure-700 hover:bg-azure-100 hover:text-azure-800",
  /* The primary on navy, deep azure or a photograph. */
  inverse: "bg-paper text-navy hover:bg-azure-100",
  /* The secondary on navy, deep azure or a photograph. */
  inverseOutline: "text-paper ring-1 ring-paper/55 ring-inset hover:bg-paper/10 hover:ring-paper",
};

type Common = { variant?: ButtonVariant; size?: keyof typeof SIZE; icon?: "arrow" | "external" | ReactNode; className?: string; children: ReactNode };

function Trailing({ icon }: { icon: Common["icon"] }) {
  if (icon === "arrow") return <ArrowRight aria-hidden size={18} strokeWidth={1.75} className="transition-transform duration-200 ease-out-expo group-hover/btn:translate-x-0.5" />;
  if (icon === "external") return <ArrowUpRight aria-hidden size={18} strokeWidth={1.75} className="transition-transform duration-200 ease-out-expo group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />;
  return icon ? <>{icon}</> : null;
}

/** A link styled as a button. `disabled` keeps it in place, unreachable and announced as unavailable. */
export function ButtonLink({ href, variant = "secondary", size = "md", icon, className, children, disabled, external }: Common & { href: string; disabled?: boolean; external?: boolean }) {
  const cls = cx(base, SIZE[size], VARIANT[variant], className);
  if (disabled)
    return (
      <a aria-disabled className={cls}>
        {children}
        <Trailing icon={icon} />
      </a>
    );
  return (
    <Link href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
      {children}
      <Trailing icon={external && !icon ? "external" : icon} />
      {external ? <span className="sr-only">(opens in a new tab)</span> : null}
    </Link>
  );
}

/** A real button: submits or acts. `loading` disables it and says so. */
export function Button({ variant = "secondary", size = "md", icon, className, children, loading, ...rest }: Common & { loading?: boolean } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button {...rest} disabled={rest.disabled || loading} aria-busy={loading || undefined} className={cx(base, SIZE[size], VARIANT[variant], loading && "disabled:opacity-100", className)}>
      {loading ? <LoaderCircle aria-hidden size={18} strokeWidth={2} className="animate-spin" /> : null}
      {children}
      {loading ? null : <Trailing icon={icon} />}
    </button>
  );
}

/** A text link with an arrow: "Explore Tofino". Body size, so it never adds a type style to a section. */
export function ArrowLink({ href, children, tone = "azure", className }: { href: string; children: ReactNode; tone?: "azure" | "paper"; className?: string }) {
  return (
    <Link
      href={href}
      className={cx(
        "group/link inline-flex items-center gap-1.5 text-body hover:underline",
        tone === "azure" ? "text-azure-700 hover:text-azure-800" : "text-paper",
        className,
      )}
    >
      {children}
      <ArrowRight aria-hidden size={17} strokeWidth={1.75} className="shrink-0 transition-transform duration-200 ease-out-expo group-hover/link:translate-x-0.5" />
    </Link>
  );
}

export type BadgeTone = "neutral" | "azure" | "wildlife";
const BADGE: Record<BadgeTone, string> = {
  neutral: "bg-neutral-100 text-neutral-700",
  azure: "bg-azure-100 text-azure-800",
  wildlife: "bg-ocean-100 text-ocean-800",
};

/** A short status word. Never a vertical's colour; wildlife and availability are the only emerald uses. */
export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center gap-1 rounded-control px-2 py-0.5 text-caption font-medium", BADGE[tone], className)}>{children}</span>;
}
