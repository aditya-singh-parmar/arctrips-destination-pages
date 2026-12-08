export type LinkKind = "internal" | "external" | "other";

/** Internal paths and hashes use next/link, http links open in a new tab, anything else (mailto, tel) is a plain anchor. */
export function linkKind(href: string): LinkKind {
  if (href.startsWith("/") || href.startsWith("#")) return "internal";
  if (href.startsWith("http")) return "external";
  return "other";
}

/** The visually hidden notice every external link carries. */
export const newTabNotice = "(opens in a new tab)";
