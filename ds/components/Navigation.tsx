import Link from "next/link";
import { ChevronRight, Menu, Search, X } from "lucide-react";
import { JsonLd } from "./JsonLd";
import { cx } from "../cx";

export type NavLink = { label: string; href: string; current?: boolean };

/**
 * The global header (D-29, Hermelie's order): the lockup, the four sections, search. Sticky, 64px. Below 768px
 * the sections fold into a disclosure that works without JavaScript.
 */
export function Header({ links, home = "/", searchHref }: { links: NavLink[]; home?: string; searchHref?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-150 bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex h-header max-w-wrap items-center justify-between gap-6 px-gutter">
        <Link href={home} className="-m-2 rounded-control p-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- an SVG lockup, drawn at its own size */}
          <img src="/logo/arctrips-lockup-deep-sea.svg" alt="ArcTrips" width={713} height={116} className="h-7 w-auto md:h-8" />
        </Link>
        <nav aria-label="Main" className="hidden h-full md:block">
          <ul className="flex h-full items-center gap-1">
            {links.map((l) => (
              <li key={l.href} className="h-full">
                <Link
                  href={l.href}
                  aria-current={l.current ? "page" : undefined}
                  className={cx(
                    "relative flex h-full items-center px-3 text-body font-medium transition-colors duration-200",
                    "after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-azure-600 after:opacity-0 after:transition-opacity",
                    l.current ? "text-azure-700 after:opacity-100" : "text-neutral-800 hover:text-neutral-900 hover:after:bg-neutral-300 hover:after:opacity-100",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          {searchHref ? (
          <Link href={searchHref} className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 text-body font-medium text-neutral-800 ring-1 ring-neutral-200 ring-inset transition-colors hover:bg-neutral-50 hover:ring-neutral-400">
            <Search aria-hidden size={18} strokeWidth={1.75} />
            <span className="max-sm:sr-only">Search</span>
          </Link>
          ) : null}
          <details className="group/menu relative md:hidden">
            <summary className="flex size-11 cursor-pointer list-none items-center justify-center rounded-control text-neutral-900 ring-1 ring-neutral-200 ring-inset [&::-webkit-details-marker]:hidden">
              <Menu aria-hidden size={20} strokeWidth={1.75} className="group-open/menu:hidden" />
              <X aria-hidden size={20} strokeWidth={1.75} className="hidden group-open/menu:block" />
              <span className="sr-only">Menu</span>
            </summary>
            <nav aria-label="Main" className="fixed inset-x-0 top-header border-b border-neutral-150 bg-paper shadow-raise">
              <ul className="mx-auto flex max-w-wrap flex-col px-gutter py-2">
                {links.map((l) => (
                  <li key={l.href} className="border-b border-neutral-150 last:border-0">
                    <Link href={l.href} aria-current={l.current ? "page" : undefined} className={cx("flex min-h-13 items-center justify-between text-body font-medium", l.current ? "text-azure-700" : "text-neutral-900")}>
                      {l.label}
                      <ChevronRight aria-hidden size={18} strokeWidth={1.75} className="text-neutral-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

export type Crumb = { label: string; href?: string };

/**
 * The trail (D-29: it scrolls with the page). The last item is the page itself and is not a link. With `origin`
 * it also writes the BreadcrumbList structured data search engines show under the result.
 */
export function Breadcrumb({ items, origin }: { items: Crumb[]; origin?: string }) {
  if (items.length < 2) return null;
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-small">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="inline-flex items-center gap-1.5">
              {last || !c.href ? (
                <span aria-current={last ? "page" : undefined} className="text-neutral-900">
                  {c.label}
                </span>
              ) : (
                <Link href={c.href} className="text-neutral-600 transition-colors hover:text-azure-700 hover:underline">
                  {c.label}
                </Link>
              )}
              {last ? null : <ChevronRight aria-hidden size={15} strokeWidth={1.75} className="text-neutral-400" />}
            </li>
          );
        })}
      </ol>
      {origin ? (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: new URL(c.href, origin).toString() } : {}) })),
          }}
        />
      ) : null}
    </nav>
  );
}

/**
 * Page tabs: sibling pages, each its own URL (a town's Overview, Things to do, Plan your trip). Sticky under the
 * header like the section tabs, with the current page marked. Scrolls sideways on a phone.
 */
export function TabNav({ label, tabs, current }: { label: string; tabs: { id: string; label: string; href: string }[]; current?: string }) {
  return (
    <nav aria-label={label} className="sticky top-header z-30 border-b border-neutral-150 bg-paper/95 backdrop-blur-md">
      <ul className="scrollbar-none mx-auto flex h-tabs max-w-wrap scroll-px-gutter items-stretch gap-6 overflow-x-auto px-gutter md:gap-8">
        {tabs.map((t) => {
          const on = t.id === current;
          return (
            <li key={t.id} className="flex shrink-0">
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "relative flex items-center text-body font-medium whitespace-nowrap transition-colors duration-200",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors",
                  on ? "text-neutral-900 after:bg-azure-600" : "text-neutral-600 after:bg-transparent hover:text-neutral-900 hover:after:bg-neutral-300",
                )}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The first focusable thing on a page: jumps past the header to the content. Visible only when focused. */
export function SkipLink({ target = "#main" }: { target?: string }) {
  return (
    <a href={target} className="sr-only z-50 rounded-control bg-paper px-4 py-3 text-body font-medium text-neutral-900 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
      Skip to content
    </a>
  );
}
