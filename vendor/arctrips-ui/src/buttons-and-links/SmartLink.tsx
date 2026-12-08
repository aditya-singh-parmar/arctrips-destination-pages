import Link from "next/link";
import type { ReactNode } from "react";
import { linkKind } from "./href";

type Props = {
  href: string;
  className: string;
  children: ReactNode;
  ariaLabel?: string;
};

/**
 * The one anchor every link in this category renders through: next/link for
 * internal hrefs, a new-tab anchor for http hrefs, a plain anchor otherwise.
 * Internal to the category, not exported from the barrel.
 */
export default function SmartLink({ href, className, children, ariaLabel }: Props) {
  const kind = linkKind(href);
  if (kind === "internal") {
    return (
      <Link href={href} className={className} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  if (kind === "external") {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} className={className} aria-label={ariaLabel}>
      {children}
    </a>
  );
}
