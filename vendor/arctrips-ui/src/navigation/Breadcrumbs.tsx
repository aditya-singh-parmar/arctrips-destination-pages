import { ChevronLeft, ChevronRight } from "lucide-react";
import NavAnchor from "./NavAnchor";

export type BreadcrumbItem = { href?: string; label: string };

export type BreadcrumbsProps = {
  /** From the top of the section down. The last item is the current page and takes no href. */
  items: BreadcrumbItem[];
};

const linkClass =
  "inline-flex min-h-tap items-center gap-1 text-control font-normal text-neutral-600 underline-offset-4 transition-colors duration-150 ease-arc hover:text-neutral-900 hover:underline active:text-azure-700";

/**
 * The trail from the top of a section to the current page. Use it on pages
 * three or more levels deep. Below md only the parent shows, with a back
 * chevron. Server component.
 */
export default function Breadcrumbs({ items }: BreadcrumbsProps) {
  const last = items.length - 1;
  const parent = last > 0 ? last - 1 : 0;
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 max-w-full">
      <ol className="flex min-w-0 items-center gap-2">
        {items.map((item, index) => {
          const isLast = index === last;
          const isParent = index === parent;
          return (
            <li key={`${item.label}-${index}`} className={`${isParent ? "flex" : "hidden md:flex"} items-center gap-2 ${isLast ? "min-w-0" : "shrink-0"}`}>
              {isLast ? (
                <span aria-current="page" className="block max-w-sidebar truncate text-control font-normal text-neutral-900">
                  {item.label}
                </span>
              ) : item.href ? (
                <NavAnchor href={item.href} className={linkClass}>
                  {isParent ? <ChevronLeft aria-hidden="true" size={16} strokeWidth={2} className="shrink-0 md:hidden" /> : null}
                  {item.label}
                </NavAnchor>
              ) : (
                <span className="inline-flex min-h-tap items-center text-control font-normal text-neutral-600">{item.label}</span>
              )}
              {isLast ? null : <ChevronRight aria-hidden="true" size={14} strokeWidth={2} className="hidden shrink-0 text-neutral-600 md:block" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
