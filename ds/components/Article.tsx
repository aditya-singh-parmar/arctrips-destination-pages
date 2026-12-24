import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Photo } from "../cx";
import { cx } from "../cx";

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3 | 4; text: string }
  | { type: "list"; ordered?: boolean; items: readonly string[] }
  | { type: "figure"; photo: Photo }
  | { type: "fact"; label: string; text: string }
  | { type: "table"; head: readonly string[]; rows: readonly (readonly string[])[] }
  | { type: "cards"; title: string; items: readonly { name: string; text?: string; photo?: Photo; /** Where the card leads, when it is another page. */ href?: string }[] };

/** A heading's anchor: lowercase words joined by hyphens. */
export const headingId = (text: string, prefix = "") =>
  `${prefix}${text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

/** "**Label:** the rest" is the one piece of markup the records carry. */
export function Rich({ text }: { text: string }) {
  const m = /^\*\*(.+?)\*\*\s*(.*)$/.exec(text);
  return m ? (
    <>
      <strong>{m[1]}</strong> {m[2]}
    </>
  ) : (
    <>{text}</>
  );
}

const frame = "relative overflow-hidden rounded-card bg-neutral-100";

function Figures({ photos, bleed }: { photos: Photo[]; bleed: boolean }) {
  /* Photographs may sit side by side; words never do. */
  const one = photos.length === 1;
  return (
    <div data-wide={bleed || undefined} className={cx("grid gap-3", one ? "" : photos.length % 3 === 0 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2")}>
      {photos.map((p, i) => (
        <div key={p.src} className={cx(frame, one ? "aspect-3/2" : "aspect-4/3", photos.length === 3 && i === 0 && "max-sm:col-span-2")}>
          <Image src={p.src} alt={p.alt} fill sizes="(min-width: 1000px) 960px, 100vw" className="object-cover" />
        </div>
      ))}
    </div>
  );
}

function Table({ head, rows }: { head: readonly string[]; rows: readonly (readonly string[])[] }) {
  /* On a phone each row becomes its own block, so nothing is cut off or scrolls sideways. */
  return (
    <table className="w-full border-collapse text-start">
      <thead className="max-sm:sr-only">
        <tr className="border-b border-neutral-300">
          {head.map((h, i) => (
            <th key={i} scope="col" className="py-3 pr-5 text-start align-bottom font-semibold text-neutral-900">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-b border-neutral-150 max-sm:block max-sm:py-3">
            {r.map((c, k) =>
              c ? (
                <td key={k} className={cx("align-top max-sm:block sm:py-3 sm:pr-5", k === 0 && "font-semibold text-neutral-900")}>
                  {k ? <span className="text-neutral-600 sm:hidden">{`${head[k] ?? ""}: `}</span> : null}
                  {c}
                </td>
              ) : (
                <td key={k} className="max-sm:hidden" />
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Cards({ title, items }: { title: string; items: readonly { name: string; text?: string; photo?: Photo; href?: string }[] }) {
  const shown = items.filter((i) => i.photo), rest = items.filter((i) => !i.photo);
  return (
    <div data-wide className="flex flex-col gap-5">
      {title ? <h3 className="text-subheading">{title}</h3> : null}
      <div className={cx("grid gap-x-4 gap-y-6", shown.length === 2 ? "grid-cols-1 sm:grid-cols-2" : shown[0]?.href ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3")}>
        {shown.map((it) => (
          <figure key={it.name} className="group relative flex flex-col gap-2">
            {it.photo ? (
              <div className={cx(frame, "aspect-4/3")}>
                <Image src={it.photo.src} alt={it.photo.alt} fill sizes="(min-width: 640px) 310px, 50vw" className="object-cover" />
              </div>
            ) : null}
            <figcaption>
              {it.href ? <Link href={it.href} className="block font-semibold text-neutral-900 group-hover:text-azure-700 after:absolute after:inset-0 after:rounded-card focus-visible:outline-0 focus-visible:after:outline-2 focus-visible:after:outline-azure-600">{it.name}</Link> : <span className="block font-semibold text-neutral-900">{it.name}</span>}
              {it.text ? <span className="block text-neutral-600">{it.text}</span> : null}
            </figcaption>
          </figure>
        ))}
      </div>
      {rest.length ? <p className="text-neutral-700">{`Also ${rest.map((r) => (r.text ? `${r.name.toLowerCase()} (${r.text.charAt(0).toLowerCase()}${r.text.slice(1).replace(/\.$/, "")})` : r.name.toLowerCase())).join(", ")}.`}</p> : null}
    </div>
  );
}

/** Blocks as elements. Neighboring photos share a row; neighboring facts share one list, each on its own line. */
export function renderBlocks(blocks: readonly ArticleBlock[], { idPrefix = "", bleed = false, base = 2, after = base === 2 ? 1 : base }: { idPrefix?: string; bleed?: boolean; base?: 2 | 3; after?: number } = {}): ReactNode[] {
  const out: ReactNode[] = [];
  /* Levels go down one at a time, whatever the document did; `after` is the level of the heading these blocks stand under. */
  let last = after;
  const ids = new Set<string>();
  const once = (id: string) => (ids.has(id) ? undefined : (ids.add(id), id));
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "figure") {
      const L = [b.photo];
      while (blocks[i + 1]?.type === "figure" && L.length < 6) L.push((blocks[++i] as { photo: Photo }).photo);
      out.push(<Figures key={i} photos={L} bleed={bleed} />);
    } else if (b.type === "fact") {
      const L = [b];
      while (blocks[i + 1]?.type === "fact") L.push(blocks[++i] as typeof b);
      out.push(
        <dl key={i} className="border-t border-neutral-150">
          {L.map((f, k) => (
            <div key={k} className="border-b border-neutral-150 py-2.5 sm:grid sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-5">
              <dt className="font-semibold text-neutral-900">{f.label}</dt>
              <dd className="text-neutral-700">{f.text}</dd>
            </div>
          ))}
        </dl>,
      );
    } else if (b.type === "heading") {
      const n = Math.min(4, b.level + base - 2, last + 1), id = b.level < 4 ? once(headingId(b.text, idPrefix)) : undefined;
      last = n;
      out.push(n === 2 ? <h2 key={i} id={id}>{b.text}</h2> : n === 3 ? <h3 key={i} id={id}>{b.text}</h3> : <h4 key={i} id={id}>{b.text}</h4>);
    } else if (b.type === "list") {
      const Tag = b.ordered ? "ol" : "ul";
      out.push(<Tag key={i}>{b.items.map((t, k) => <li key={k}><Rich text={t} /></li>)}</Tag>);
    } else if (b.type === "table") out.push(<Table key={i} head={b.head} rows={b.rows} />);
    else if (b.type === "cards") out.push(<Cards key={i} title={b.title} items={b.items} />);
    else out.push(<p key={i}><Rich text={b.text} /></p>);
  }
  return out;
}

export const flow = cx(
  "min-w-0 text-body text-neutral-800 [&>*+*]:mt-5",
  "[&>h2]:mt-14 [&>h2]:scroll-mt-40 [&>h2]:text-heading [&>h2+*]:mt-5 [&>h3]:mt-10 [&>h3]:scroll-mt-40 [&>h3]:text-subheading [&>h3+*]:mt-3 [&>h4]:mt-7 [&>h4]:font-semibold [&>h4+*]:mt-2",
  "[&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&_li+li]:mt-2 [&_li]:marker:text-azure-600 [&_strong]:font-semibold [&_strong]:text-neutral-900",
  "[&>*:first-child]:mt-0",
);

/** A guide's body: one centered column of words, with its photographs a step wider than the words. */
export function ArticleBody({ blocks, idPrefix = "", after, children }: { blocks: readonly ArticleBlock[]; idPrefix?: string; after?: number; children?: ReactNode }) {
  return (
    <div className={cx(flow, "mx-auto w-full max-w-[720px] lg:[&>[data-wide]]:-mx-[120px] [&>[data-wide]]:my-9")}>
      {renderBlocks(blocks, { idPrefix, bleed: true, after })}
      {children}
    </div>
  );
}
