/** Joins class names, dropping empty ones. */
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type Photo = { src: string; alt: string; width?: number; height?: number };

/** A heading level a component renders at, so a section can sit at any depth of the page outline. */
export type Level = 1 | 2 | 3 | 4;
