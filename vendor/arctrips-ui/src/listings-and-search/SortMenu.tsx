"use client";

import { ChevronDown } from "lucide-react";
import { DropdownMenu, type DropdownItem } from "../overlays";
import PillTrigger from "./PillTrigger";
import { sortLabels, sortOrder, type SortKey } from "./sort";

/** A custom sort: its key and the words the menu and trigger show. Labels hold no colon. */
export type SortOption<K extends string = string> = { key: K; label: string };

export type SortMenuProps<K extends string = SortKey> = {
  value: K;
  onChange: (value: K) => void;
  /** The sorts to offer. A key from the built in set takes its standard label; an object brings its own, for Newest, Lowest rated or Recently added. */
  options?: (K | SortOption<K>)[];
};

function labelFor<K extends string>(option: K | SortOption<K>): SortOption<K> {
  if (typeof option !== "string") return option;
  return { key: option, label: sortLabels[option as unknown as SortKey] ?? option };
}

/** The sort order for results. One radio item per sort, the current one checked. */
export default function SortMenu<K extends string = SortKey>({ value, onChange, options }: SortMenuProps<K>) {
  const list = (options ?? (sortOrder as unknown as K[])).map(labelFor);
  const current = list.find((o) => o.key === value)?.label ?? value;
  const items: DropdownItem[] = list.map((o) => ({
    type: "radio",
    label: o.label,
    value: o.key,
    checked: o.key === value,
    onSelect: () => onChange(o.key),
  }));

  return (
    <DropdownMenu
      label="Sort results"
      align="end"
      items={items}
      renderTrigger={(trigger) => (
        <PillTrigger iconEnd={ChevronDown} {...trigger}>
          <span className="text-neutral-600">Sort:</span>
          <span className="text-neutral-900">{current}</span>
        </PillTrigger>
      )}
    />
  );
}
