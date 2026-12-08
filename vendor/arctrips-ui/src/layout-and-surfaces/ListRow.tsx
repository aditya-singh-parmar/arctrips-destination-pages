import Link from "next/link";
import type { ReactNode } from "react";

export type ListRowProps = {
  children: ReactNode;
  /** Names the row for assistive tech, for example "Open Big Beach cabin". The whole row is one target. */
  label: string;
  /** Opens a page. Use it when the row is a link. */
  href?: string;
  /** Runs when the row is chosen. Use it when the row opens a panel. */
  onSelect?: () => void;
};

const target = "absolute inset-0 rounded-control focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-azure-600/50";

/**
 * One row of a list, at least 72px tall with a hairline under it. The whole
 * row is the target: it washes neutral-50 on hover and draws the focus ring
 * on the row. Links, buttons and fields inside the row, such as a menu
 * button, stay clickable; a click anywhere else opens the row. Put rows in a `ul`; ListRow
 * renders the `li`. Server-compatible: onSelect must come from a client parent.
 */
export default function ListRow({ children, label, href, onSelect }: ListRowProps) {
  return (
    <li className="relative flex min-h-18 items-center gap-4 border-b border-neutral-150 py-3 transition-colors duration-150 ease-arc hover:bg-neutral-50">
      {href ? (
        <Link href={href} aria-label={label} className={target} />
      ) : (
        <button type="button" aria-label={label} onClick={onSelect} className={target} />
      )}
      <div className="pointer-events-none relative flex min-w-0 flex-1 items-center gap-4 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_select]:pointer-events-auto">{children}</div>
    </li>
  );
}
