/**
 * The real mark, read from public/logo/arctrips-mark-navy.svg when the package
 * is built (markPath.generated.json), so the construction diagrams use the
 * file's own path data and never a redraw.
 */
import mark from "./markPath.generated.json";

export type MarkPath = {
  /** The path data of the single filled outline. */
  d: string;
  /** The transform the file applies to its group. */
  transform: string;
  /** The file's viewBox size. */
  width: number;
  height: number;
};

export function readMark(): MarkPath {
  return mark;
}
