import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { linkKind, newTabNotice } from "./href";
import SmartLink from "./SmartLink";

type Tone = "default" | "onNavy" | "name";

export type TextLinkProps = {
  href: string;
  children: ReactNode;
  tone?: Tone;
  /** For a link on its own line (footer, legal): grows to a 44px target. */
  standalone?: boolean;

};

const base =
  "rounded-link font-medium link-decoration underline-offset-4 decoration-1 transition-colors duration-200 ease-arc hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-0";

const toneClass: Record<Tone, string> = {
  default: "text-azure-600 decoration-link-line hover:text-azure-700 focus-visible:outline-azure-600",
  onNavy: "text-azure-250 decoration-link-line hover:text-paper focus-visible:outline-azure-300",
  name: "text-heading decoration-transparent hover:text-azure-800 focus-visible:outline-azure-600",
};

export default function TextLink({ href, children, tone = "default", standalone = false }: TextLinkProps) {
  const external = linkKind(href) === "external";
  const classes = [base, toneClass[tone], standalone ? "inline-flex min-h-tap items-center px-link-x" : ""].filter(Boolean).join(" ");
  return (
    <SmartLink href={href} className={classes}>
      {children}
      {external ? (
        <>
          {/* The word joiner keeps the icon on the line of the last word. */}
          <span aria-hidden="true">{"⁠"}</span>
          <ExternalLink size={16} strokeWidth={2} aria-hidden="true" className={standalone ? "ml-1 shrink-0" : "ml-1 inline-block shrink-0 align-text-bottom"} />
          <span className="sr-only">{newTabNotice}</span>
        </>
      ) : null}
    </SmartLink>
  );
}
