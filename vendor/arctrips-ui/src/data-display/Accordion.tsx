import { ChevronDown, ChevronUp, type LucideIcon } from "lucide-react";
import { useId, type ElementType, type ReactNode } from "react";

export type AccordionItem = {
  id: string;
  title: string;
  content: ReactNode;
  /** A 16px icon before the title. */
  icon?: LucideIcon;
  /** Text or a node after the title, before the chevron, for example "2 of 6 rated". It stays visible when the item is closed. */
  summary?: ReactNode;
};

export type AccordionProps = {
  items: AccordionItem[];
  /** When true, opening one item closes the others. */
  single?: boolean;
  /** Ids of the items that start open. */
  defaultOpen?: string[];
  headingLevel?: 2 | 3 | 4;
};

/** Expandable sections built on details and summary, so it works without JavaScript. Server component. */
export default function Accordion({ items, single = false, defaultOpen = [], headingLevel = 3 }: AccordionProps) {
  const group = useId();
  const Heading: ElementType = `h${headingLevel}`;
  return (
    <div>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <details key={item.id} name={single ? group : undefined} open={defaultOpen.includes(item.id) || undefined} className="group not-last:border-b not-last:border-neutral-150">
            <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-4 rounded-card border border-transparent py-3 text-control font-medium text-neutral-900 outline-none marker:hidden hover:underline focus-visible:border-azure-600 focus-visible:ring-3 focus-visible:ring-azure-600/50">
              <Heading className="flex min-w-0 items-center gap-2 text-control font-medium text-inherit">
                {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
                {item.title}
              </Heading>
              <span className="flex shrink-0 items-center gap-2 text-control font-normal text-neutral-600">
                {item.summary ? <span className="no-underline">{item.summary}</span> : null}
                <ChevronDown size={16} strokeWidth={2} aria-hidden="true" className="group-open:hidden" />
                <ChevronUp size={16} strokeWidth={2} aria-hidden="true" className="hidden group-open:block" />
              </span>
            </summary>
            <div className="max-w-measure pb-4 text-control text-neutral-900">{item.content}</div>
          </details>
        );
      })}
    </div>
  );
}
