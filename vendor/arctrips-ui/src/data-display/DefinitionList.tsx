import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type DefinitionItem = {
  term: string;
  description: ReactNode;
  /** A 16px icon before the term. */
  icon?: LucideIcon;
};

export type DefinitionListProps = {
  items: DefinitionItem[];
  /** stacked puts the term over the value. columns puts them side by side from md. inline keeps term and value on one row at every width, the value right aligned, each row at least 44px tall. */
  layout?: "stacked" | "columns" | "inline";
  /** Hairlines between pairs. Off by default. */
  dividers?: boolean;
  /** `strong` is the heading colour at weight 500, the default. `regular` is the body ink at weight 400, for a panel whose values read as text. */
  valueWeight?: "strong" | "regular";
};

const valueClass = {
  strong: "font-medium text-heading",
  regular: "font-normal text-content",
} as const;

const pairClass = {
  columns: "grid gap-2 md:grid-cols-3 md:gap-4",
  stacked: "flex flex-col gap-2",
  inline: "flex min-h-tap items-center justify-between gap-4",
} as const;

const descriptionClass = {
  columns: "md:col-span-2",
  stacked: "",
  inline: "text-right",
} as const;

/** Label and value pairs about one thing. Stacked and undivided by default. Server component. */
export default function DefinitionList({ items, layout = "stacked", dividers = false, valueWeight = "strong" }: DefinitionListProps) {
  return (
    <dl className={dividers ? "flex flex-col divide-y divide-neutral-150" : layout === "inline" ? "flex flex-col" : "flex flex-col gap-4"}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.term} className={`${pairClass[layout]} ${dividers ? (layout === "inline" ? "" : "py-3") : ""}`}>
            <dt className={`flex items-center gap-2 text-control font-normal text-neutral-600 ${layout === "inline" ? "shrink-0" : ""}`}>
              {Icon ? <Icon size={16} strokeWidth={2} aria-hidden="true" className="shrink-0" /> : null}
              {item.term}
            </dt>
            <dd className={["min-w-0 text-body leading-ctrl tabular-nums", valueClass[valueWeight], descriptionClass[layout]].filter(Boolean).join(" ")}>
              {item.description}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
