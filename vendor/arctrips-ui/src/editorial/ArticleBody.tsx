import { Blockquote } from "../typography";
import { headingId, type PostBlock } from "../lib/editorial";
import ArticleFigure from "./ArticleFigure";

export type ArticleBodyProps = {
  blocks: readonly PostBlock[];
  /** Put in front of every heading id, so two articles on one page never share an id. Pass the same prefix to tocItems. */
  idPrefix?: string;
  /** Sets the first paragraph at the lede size. Default true. */
  lead?: boolean;
};

const calloutTone = { ocean: "bg-ocean-100", brand: "bg-azure-100" } as const;

function Block({ block, idPrefix, lead }: { block: PostBlock; idPrefix: string; lead: boolean }) {
  switch (block.type) {
    case "paragraph":
      return <p className={`max-w-2xl text-neutral-900 ${lead ? "text-lede" : "text-body"}`}>{block.text}</p>;
    case "heading":
      return block.level === 2 ? (
        <h2 id={headingId(block.text, idPrefix)} className="max-w-3xl scroll-mt-24 pt-8 text-section text-neutral-900">
          {block.text}
        </h2>
      ) : (
        <h3 id={headingId(block.text, idPrefix)} className="max-w-3xl scroll-mt-24 pt-4 text-panel text-neutral-900">
          {block.text}
        </h3>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`flex max-w-2xl flex-col gap-2 pl-6 text-body text-neutral-900 marker:text-neutral-600 ${block.ordered ? "list-decimal" : "list-disc"}`}>
          {block.items.map((item) => (
            <li key={item} className="pl-2 tabular-nums">
              {item}
            </li>
          ))}
        </Tag>
      );
    }
    case "figure":
      return <ArticleFigure photo={block.photo} caption={block.caption} credit={block.credit} size={block.size ?? "text"} />;
    case "quote":
      return (
        <div className="py-4">
          <Blockquote size="lg" cite={block.cite}>
            {block.text}
          </Blockquote>
        </div>
      );
    case "callout":
      return (
        <div role="note" className={`flex max-w-2xl flex-col gap-2 rounded-card p-6 text-body text-neutral-900 ${calloutTone[block.tone ?? "ocean"]}`}>
          {block.title ? <p className="font-semibold text-neutral-900">{block.title}</p> : null}
          <p>{block.text}</p>
        </div>
      );
  }
}

/**
 * Renders a post's blocks at reading size: a lead paragraph, then 17px in a 672px column,
 * headings that open sections with room above them, figures that can run
 * wider than the text, pull quotes and quiet notes. Server component.
 */
export default function ArticleBody({ blocks, idPrefix = "", lead = true }: ArticleBodyProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {blocks.map((block, index) => (
        <Block key={`${block.type}-${index}`} block={block} idPrefix={idPrefix} lead={lead && index === blocks.findIndex((b) => b.type === "paragraph")} />
      ))}
    </div>
  );
}
