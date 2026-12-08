import { useId, type ReactNode } from "react";
import Logo from "../foundations/Logo";
import { Container } from "../layout-and-surfaces";
import { SectionIntro } from "../typography";
import NavAnchor from "./NavAnchor";
import type { NavItem } from "./nav-utils";

export type FooterColumn = { heading: string; links: NavItem[] };

export type SiteFooterProps = {
  /** One to four link columns. */
  columns: FooterColumn[];
  /** One or two plain sentences under the logo. */
  note?: string;
  /** The closing line, for example the version and where it is made. */
  legal: string;
  /** Links at the right of the closing line, for example Privacy and Terms. */
  legalLinks?: NavItem[];
  /** Under the note, in the left half, for example a NewsletterSignup on navy. */
  children?: ReactNode;
  /** Run to the 1440px docs column instead of the 1200px wrap, to line up with a wider page. Default false. */
  wide?: boolean;
  /**
   * A closing line that opens the footer, above the logo and the columns, for a page that ends on its promise: the
   * heading, one sentence and the actions (a Button on navy). A hairline separates it from the links. One per page.
   */
  lead?: { heading: string; lede?: string; actions?: ReactNode };
};

const linkClass =
  "inline-flex min-h-tap items-center rounded-control px-2 py-2 text-body text-paper/80 transition-colors duration-150 ease-arc hover:text-paper active:text-paper";

const wrapClass = "flex flex-col gap-12 py-12 md:py-16";

/** The footer's inner column: the 1200px wrap, or the 1440px docs column when wide. */
function Wrap({ wide, children }: { wide: boolean; children: ReactNode }) {
  if (wide) return <div className={`mx-auto w-full max-w-docs px-gutter ${wrapClass}`}>{children}</div>;
  return <Container className={wrapClass}>{children}</Container>;
}

/** Two columns on a phone, four from 640px, counted by the footer's own width. */
const columnsClass: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 @2xl:grid-cols-3",
  4: "grid-cols-2 @2xl:grid-cols-4",
};

/**
 * The page footer on navy: the logo, a note and an optional slot on the left,
 * link columns on the right, a closing line and legal links under a rule. Use
 * it once per layout. It answers to its own width: the two halves sit side by
 * side from 1024px wide up. Server component.
 */
export default function SiteFooter({ columns, note, legal, legalLinks, children, wide = false, lead }: SiteFooterProps) {
  const baseId = useId();
  return (
    <footer data-ground="navy" className="@container bg-navy text-paper">
      <Wrap wide={wide}>
        {lead ? (
          <div className="flex flex-col gap-8 border-b border-paper/20 pb-12 @3xl:flex-row @3xl:items-end @3xl:justify-between">
            <SectionIntro heading={lead.heading} lede={lead.lede} tone="onNavy" id={`${baseId}-lead`} />
            {lead.actions ? <div className="shrink-0">{lead.actions}</div> : null}
          </div>
        ) : null}
        <div className="flex flex-col gap-12 @5xl:grid @5xl:grid-cols-2 @5xl:gap-12">
          <div className="flex flex-col gap-6">
            <div>
              <Logo size="md" colourway="white" />
            </div>
            {note ? <p className="max-w-lede text-body text-paper/80">{note}</p> : null}
            {children}
          </div>
          <div className={`grid gap-8 ${columnsClass[Math.min(columns.length, 4)] ?? columnsClass[1]}`}>
            {columns.slice(0, 4).map((column, index) => {
              const headingId = `${baseId}-column-${index}`;
              return (
                <div key={column.heading} className="flex flex-col gap-2">
                  <p id={headingId} className="text-control font-semibold text-paper">
                    {column.heading}
                  </p>
                  <ul aria-labelledby={headingId} className="-mx-2 flex flex-col">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <NavAnchor href={link.href} className={linkClass}>
                          {link.label}
                        </NavAnchor>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
        <div className="flex flex-col gap-6 border-t border-paper/20 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-body text-paper/70">{legal}</p>
          {legalLinks && legalLinks.length > 0 ? (
            <ul aria-label="Legal" className="flex flex-wrap gap-x-4">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <NavAnchor href={link.href} className={linkClass}>
                    {link.label}
                  </NavAnchor>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Wrap>
    </footer>
  );
}
