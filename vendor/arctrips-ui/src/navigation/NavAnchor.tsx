import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  className: string;
  children: ReactNode;
  current?: "page" | "step" | "location";
  ariaLabel?: string;
};

/**
 * The one anchor every link in this category renders through: next/link for
 * paths and hashes, a plain anchor for anything else (mailto, tel, http).
 * Internal to the category, not exported from the barrel.
 */
export default function NavAnchor({ href, className, children, current, ariaLabel }: Props) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={className} aria-current={current} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} aria-current={current} aria-label={ariaLabel}>
      {children}
    </a>
  );
}
