import Image from "next/image";
import type { Photo } from "../cx";
import { cx } from "../cx";

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered?: boolean; items: readonly string[] }
  | { type: "figure"; photo: Photo; caption?: string; credit?: string }
  | { type: "quote"; text: string; cite?: { name: string; place?: string } }
  | { type: "callout"; title?: string; text: string };

/** A heading's anchor: lowercase words joined by hyphens. */
export const headingId = (text: string, prefix = "") =>
  `${prefix}${text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;

function Block({ block, idPrefix }: { block: ArticleBlock; idPrefix: string }) {
  switch (block.type) {
    case "paragraph":
      return <p>{block.text}</p>;
    case "heading":
      return block.level === 2 ? <h2 id={headingId(block.text, idPrefix)}>{block.text}</h2> : <h3 id={headingId(block.text, idPrefix)}>{block.text}</h3>;
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </Tag>
      );
    }
    case "figure":
      return (
        <figure className="flex flex-col gap-3">
          <div className="relative aspect-3/2 overflow-hidden rounded-card bg-neutral-100">
            <Image src={block.photo.src} alt={block.photo.alt} fill sizes="(min-width: 768px) 680px, 100vw" className="object-cover" />
          </div>
          {block.caption || block.credit ? (
            <figcaption className="text-small text-neutral-600">
              {block.caption}
              {block.credit ? <span className="text-neutral-600">{block.caption ? ". " : ""}{block.credit}</span> : null}
            </figcaption>
          ) : null}
        </figure>
      );
    case "quote":
      return (
        <blockquote className="border-l-2 border-azure-400 pl-5">
          <p className="text-subheading text-neutral-900">{block.text}</p>
          {block.cite ? <footer className="mt-2 text-small text-neutral-600">{[block.cite.name, block.cite.place].filter(Boolean).join(", ")}</footer> : null}
        </blockquote>
      );
    case "callout":
      return (
        <div role="note" className="rounded-card bg-azure-100 p-6">
          {block.title ? <p className="font-semibold text-neutral-900">{block.title}</p> : null}
          <p className={cx(block.title && "mt-1")}>{block.text}</p>
        </div>
      );
  }
}

/** A guide's body from its blocks, set as Prose: reading measure, headings that belong to what follows. */
export function ArticleBody({ blocks, idPrefix = "" }: { blocks: readonly ArticleBlock[]; idPrefix?: string }) {
  return (
    <div
      className={cx(
        "max-w-measure min-w-0 text-body text-neutral-800",
        "[&>*+*]:mt-5 [&>h2]:mt-14 [&>h2]:scroll-mt-40 [&>h2]:text-heading [&>h2+*]:mt-4 [&>h3]:mt-10 [&>h3]:text-subheading [&>h3+*]:mt-3 [&>figure]:my-10",
        "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li+li]:mt-2 [&_li]:marker:text-azure-400",
        "[&>*:first-child]:mt-0",
      )}
    >
      {blocks.map((b, i) => (
        <Block key={`${b.type}-${i}`} block={b} idPrefix={idPrefix} />
      ))}
    </div>
  );
}
