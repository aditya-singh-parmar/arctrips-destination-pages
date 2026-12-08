import NavAnchor from "./NavAnchor";
import { currentHref, type NavItem } from "./nav-utils";

export type BottomNavProps = {
  /** Three to five destinations, each with an icon. */
  items: (NavItem & { icon: NonNullable<NavItem["icon"]> })[];
  /** The path of the current page. The matching tab is marked as current. */
  activeHref: string;
  /** The accessible name of the navigation. Default "Primary". */
  label?: string;
  /** `fixed` pins the bar to the bottom of the screen and hides it from lg up. `static` draws it in the page, for a demo. Default "fixed". */
  position?: "fixed" | "static";
};

/**
 * The phone tab bar: three to five icon and label tabs, each at least 56px
 * high, the current one marked by an azure-100 pill behind its icon and
 * aria-current. White at 95% over a blur. Leave room under the page for it.
 * Server component.
 */
export default function BottomNav({ items, activeHref, label = "Primary", position = "fixed" }: BottomNavProps) {
  const current = currentHref([{ label, items }], activeHref);
  return (
    <nav
      aria-label={label}
      className={`border-t border-neutral-150 bg-paper/95 backdrop-blur-sm ${position === "fixed" ? "fixed inset-x-0 bottom-0 z-40 lg:hidden" : "w-full"}`}
    >
      <ul className="mx-auto flex max-w-lg">
        {items.map((item) => {
          const isCurrent = item.href === current;
          const Icon = item.icon;
          const spoken = item.badge ? `${item.label}, ${item.badgeLabel ?? item.badge}` : item.label;
          return (
            <li key={item.href} className="flex-1">
              <NavAnchor
                href={item.href}
                current={isCurrent ? "page" : undefined}
                ariaLabel={spoken}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-control-sm transition-colors duration-150 ease-arc ${isCurrent ? "font-semibold text-azure-800" : "font-medium text-neutral-600 hover:text-neutral-900 active:text-azure-800"}`}
              >
                <span className={`relative inline-flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-150 ease-arc ${isCurrent ? "bg-azure-100" : ""}`}>
                  <Icon size={20} strokeWidth={2} aria-hidden="true" />
                  {item.badge ? (
                    <span aria-hidden="true" className="absolute top-0 right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-azure-600 px-1 text-control-sm leading-none font-medium text-paper tabular-nums ring-2 ring-paper">
                      {item.badge}
                    </span>
                  ) : null}
                </span>
                <span aria-hidden="true">{item.label}</span>
              </NavAnchor>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
