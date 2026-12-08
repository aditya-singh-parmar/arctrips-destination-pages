import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  iconStart?: LucideIcon;
  disabled?: boolean;
  ariaLabel?: string;
};

/** A text action for TextField's trailing slot, for example Show or Apply. A real 44px target that sits inside a 36px field. */
export default function TrailingAction({ children, onClick, iconStart: Icon, disabled = false, ariaLabel }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="inline-flex h-11 items-center gap-1 rounded-card px-2 text-control font-medium text-azure-700 transition-colors duration-150 ease-arc hover:text-azure-800 focus-visible:ring-3 focus-visible:ring-azure-600/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
