import type { ReactNode } from "react";
import Logo from "../foundations/Logo";
import { Caption } from "../typography";
import NavAnchor from "./NavAnchor";
import { currentHref, type NavItem } from "./nav-utils";

export type SiteHeaderProps = {
  /** Where the logo links. Default "/". */
  homeHref?: string;
  /** A caption after the logo, for example "Design system". */
  label?: string;
  /** Primary links, shown when the bar is at least 1024px wide. */
  nav?: NavItem[];
  /** The path of the current page. The matching link is marked as current. */
  activeHref?: string;
  /** Buttons, the notification bell and the account menu, on the right. */
  actions?: ReactNode;
  /** Normally a MobileMenu. With nav it shows only while the links are folded. */
  mobileMenu?: ReactNode;
  /** Stay at the top while the page scrolls. Default true. */
  sticky?: boolean;
  /** Run to the 1440px docs column instead of the 1200px wrap, to line up with a wider page. Default false. */
  wide?: boolean;
  /** Keep the primary links in the bar at every width, for a docs specimen in a narrow frame. Default false. */
  linksAlways?: boolean;
  /** A centre slot, for example StagePills. From 1024px it sits in the middle of the bar, up to 480px wide. Below that it takes its own row under the bar. */
  centre?: ReactNode;
  /** `lockup` is the mark, wordmark and tagline (default). `wordmark` is "ArcTrips" as navy type with no tagline, the host header. */
  logo?: "lockup" | "wordmark";
  /** `end` puts the mobileMenu slot after the actions (default). `start` puts it left of the logo and shows it only below 1024px, for a layout whose sidebar takes over from there: the host header. */
  mobileMenuPlacement?: "end" | "start";
  /**
   * `links` (default) runs the primary links as ghost text links after the logo. `segmented` sets them as one bordered
   * capsule of buttons in the true centre of the bar, whatever the widths of the logo and the actions, with the current
   * page filled: for a marketing or guest site with a few top level destinations.
   */
  navStyle?: "links" | "segmented";
};

/** Whale ghost links: 44px, 12px sides, 14px at weight 500. Rest stays azure-600 (owner ruling), hover fills neutral-50. */
const linkBase = "inline-flex min-h-tap items-center rounded-full px-3 text-control font-medium transition-colors duration-150 ease-arc";
const linkRest = "text-azure-600 hover:bg-neutral-50 hover:text-azure-700 active:bg-azure-100";
const linkCurrent = "bg-azure-100 text-azure-800";

/** Segmented: buttons inside one bordered capsule, 44px tall, navy text that fills on hover; the current page is navy. */
const segCapsule = "flex items-center gap-1 whitespace-nowrap rounded-full border border-neutral-150 bg-paper p-1 shadow-raise";
const segBase = "inline-flex min-h-tap items-center rounded-full px-6 text-control font-semibold transition-colors duration-150 ease-arc";
const segRest = "text-navy hover:bg-neutral-100 active:bg-neutral-150";
const segCurrent = "bg-navy text-paper";

const barClass = "flex h-header-bar items-center justify-between gap-4 md:gap-6";

/** The bar's inner row: the 1200px wrap, or the 1440px docs column when wide. */
function Bar({ wide, children }: { wide: boolean; children: ReactNode }) {
  if (wide) return <div className={`mx-auto w-full max-w-docs px-gutter ${barClass}`}>{children}</div>;
  return <div className={`mx-auto w-full max-w-header-row px-header-x md:px-header-md-x lg:px-header-lg-x ${barClass}`}>{children}</div>;
}

/**
 * The top bar: logo, primary links, actions and the mobile menu slot. Use it
 * once per layout. 65px tall (64px bar plus its hairline); 64px in the host scope. White at 95% over a blur, so a page can scroll under it. It
 * answers to its own width, not the screen: the links show from 1024px wide up
 * and fold into the menu below. Server component.
 */
export default function SiteHeader({ homeHref = "/", label, nav, activeHref = "", actions, mobileMenu, sticky = true, wide = false, linksAlways = false, logo = "lockup", mobileMenuPlacement = "end", centre, navStyle = "links" }: SiteHeaderProps) {
  const segmented = navStyle === "segmented";
  const current = nav ? currentHref([{ label: "Main", items: nav }], activeHref) : undefined;
  return (
    <header className={["@container border-b border-neutral-150 bg-paper/95 backdrop-blur-sm", sticky ? "sticky top-0 z-40" : centre || segmented ? "relative" : ""].filter(Boolean).join(" ")}>
      <Bar wide={wide}>
        <div className="flex min-w-0 items-center gap-header-gap">
          {mobileMenu && mobileMenuPlacement === "start" ? <div className="@5xl:hidden">{mobileMenu}</div> : null}
          <NavAnchor href={homeHref} ariaLabel="ArcTrips home" className="inline-flex min-h-tap items-center rounded-full">
            {logo === "wordmark" ? <Logo variant="wordmark" decorative /> : <Logo size="md" decorative />}
          </NavAnchor>
          {label ? (
            <span className="hidden sm:block">
              <Caption as="span">{label}</Caption>
            </span>
          ) : null}
        </div>
        {nav && nav.length > 0 ? (
          <nav
            aria-label="Main"
            className={[
              linksAlways ? "block" : "hidden @5xl:block",
              segmented ? "@5xl:absolute @5xl:top-1/2 @5xl:left-1/2 @5xl:-translate-x-1/2 @5xl:-translate-y-1/2" : "",
            ].join(" ")}
          >
            <ul className={segmented ? segCapsule : "flex items-center gap-1 whitespace-nowrap"}>
              {nav.map((item) => {
                const isCurrent = item.href === current;
                return (
                  <li key={item.href}>
                    <NavAnchor href={item.href} current={isCurrent ? "page" : undefined} className={segmented ? `${segBase} ${isCurrent ? segCurrent : segRest}` : `${linkBase} ${isCurrent ? linkCurrent : linkRest}`}>
                      {item.label}
                    </NavAnchor>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
        {/* One row: the actions never wrap under the bar. */}
        <div className="flex shrink-0 items-center justify-end gap-2">
          {actions}
          {mobileMenu && mobileMenuPlacement === "end" ? <div className={nav && nav.length > 0 ? (linksAlways ? "hidden" : "@5xl:hidden") : ""}>{mobileMenu}</div> : null}
        </div>
      </Bar>
      {centre ? (
        <div className="px-4 pb-3 md:px-8 @5xl:pointer-events-none @5xl:absolute @5xl:inset-0 @5xl:flex @5xl:items-center @5xl:justify-center @5xl:p-0">
          <div className="w-full @5xl:pointer-events-auto @5xl:max-w-120">{centre}</div>
        </div>
      ) : null}
    </header>
  );
}
