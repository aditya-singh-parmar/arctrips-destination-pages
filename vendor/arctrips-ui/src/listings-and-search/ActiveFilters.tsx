"use client";

import { Chip } from "../feedback-and-status";
import { Button } from "../buttons-and-links";

export type ActiveFilter = { key: string; label: string; onRemove: () => void };

export type ActiveFiltersProps = {
  items: ActiveFilter[];
  onClearAll?: () => void;
  /** The words before the chips. */
  label?: string;
  /** Hide Clear all from lg, where the filters rail has its own. */
  hideClearFromLg?: boolean;
};

/** The applied filters as removable chips under the toolbar. Draws nothing when none are applied. */
export default function ActiveFilters({ items, onClearAll, label = "Filtering by", hideClearFromLg = false }: ActiveFiltersProps) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-control text-neutral-600">{label}</span>
      <ul className="flex flex-wrap items-center gap-2">
        {items.map((item) => (
          <li key={item.key}>
            <Chip onRemove={item.onRemove}>{item.label}</Chip>
          </li>
        ))}
      </ul>
      {onClearAll ? (
        <span className={hideClearFromLg ? "lg:hidden" : ""}>
          <Button variant="ghost" size="sm" onClick={onClearAll}>
            Clear all
          </Button>
        </span>
      ) : null}
    </div>
  );
}
