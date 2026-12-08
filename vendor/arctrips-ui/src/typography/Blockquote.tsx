import { Quote } from "lucide-react";

type Tone = "default" | "onNavy";
type Size = "md" | "lg";

export type BlockquoteProps = {
  children: string;
  cite: { name: string; place?: string; detail?: string };
  /** Navy grounds turn the mark azure-250 and the text paper. */
  tone?: Tone;
  /** md is the lede size for editorial copy. lg is the panel size, for pull quotes on marketing pages. */
  size?: Size;
};

const markClass: Record<Tone, string> = { default: "text-azure-600", onNavy: "text-azure-250" };
const quoteTone: Record<Tone, string> = { default: "text-content", onNavy: "text-paper" };
const nameTone: Record<Tone, string> = { default: "text-heading", onNavy: "text-paper" };
const metaTone: Record<Tone, string> = { default: "text-neutral-600", onNavy: "text-azure-250" };
const sizeClass: Record<Size, string> = { md: "text-lede font-medium", lg: "text-panel font-semibold" };

/**
 * A quotation with a named source: an azure opening mark, the words in the
 * lede tier closed by the matching mark, then the source on one line that wraps. Server component.
 */
export default function Blockquote({ children, cite, tone = "default", size = "md" }: BlockquoteProps) {
  const meta = [cite.place, cite.detail].filter((part): part is string => Boolean(part));
  return (
    <figure className="flex w-full max-w-measure min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Quote size={24} strokeWidth={2} aria-hidden="true" focusable="false" className={`rotate-180 ${markClass[tone]}`} />
        <blockquote>
          <p className={`${sizeClass[size]} ${quoteTone[tone]} text-pretty`}>
            {children}
            <Quote size={20} strokeWidth={2} aria-hidden="true" focusable="false" className={`ml-1 inline-block align-text-top ${markClass[tone]}`} />
          </p>
        </blockquote>
      </div>
      <figcaption className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-control">
        <cite className={`font-semibold not-italic ${nameTone[tone]}`}>{cite.name}</cite>
        {meta.map((part) => (
          <span key={part} className={`inline-flex items-baseline gap-2 font-normal ${metaTone[tone]}`}>
            <span aria-hidden="true">&middot;</span>
            {part}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
