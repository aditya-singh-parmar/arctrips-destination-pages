import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { Popover } from "../overlays";

/** What Popover and DropdownMenu hand to renderTrigger. Derived, so it follows the overlays category. */
export type TriggerProps = Parameters<ComponentProps<typeof Popover>["renderTrigger"]>[0];

type Props = Omit<ComponentPropsWithRef<"button">, "className" | "style" | "children"> & {
  children: ReactNode;
  iconStart?: LucideIcon;
  iconEnd?: LucideIcon;
};

/**
 * The Whale sort trigger: a 14px radius outline control, 44px tall on touch widths and 36px from md. Button does not forward
 * a ref or aria-expanded, and a popover trigger needs both, so this category
 * draws it here. Internal: not exported from the barrel.
 */
export default function PillTrigger({ children, iconStart: IconStart, iconEnd: IconEnd, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className="inline-flex min-h-tap items-center justify-center gap-2 rounded-card border border-neutral-200 bg-paper py-2 pr-2 pl-3 text-control font-normal whitespace-nowrap text-neutral-900 md:min-h-9 transition-colors duration-150 ease-arc select-none hover:bg-azure-100 active:bg-azure-200 aria-expanded:bg-azure-100"
      {...rest}
    >
      {IconStart ? <IconStart size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
      {children}
      {IconEnd ? <IconEnd size={16} strokeWidth={2} aria-hidden="true" className="shrink-0 text-neutral-600" /> : null}
    </button>
  );
}
