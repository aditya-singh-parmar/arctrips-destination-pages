import type { LL } from "./map";

/** Anything the map can point at: a place, a town, or a whole activity seen from its town. */
export type Spot = { id: string; name: string; icon: string; at?: LL; tag?: string; photo?: { src: string; alt: string }; href?: string; cta?: string; town?: boolean; quiet?: boolean; label?: string };
/** A section of the list and what the map shows while it is read. */
export type Group = { id: string; pins: string[]; at: LL[]; max?: number; pad?: number };
export type Tab = { id: string; label: string; href: string };
