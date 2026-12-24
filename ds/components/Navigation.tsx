import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "./JsonLd";

export type NavLink = { label: string; href: string; current?: boolean };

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

/** The first focusable thing on a page: jumps past the header to the content. Visible only when focused. */
export function SkipLink({ target = "#main" }: { target?: string }) {
  return (
    <a href={target} className="sr-only z-50 rounded-control bg-paper px-4 py-3 text-body font-medium text-neutral-900 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
      Skip to content
    </a>
  );
}
