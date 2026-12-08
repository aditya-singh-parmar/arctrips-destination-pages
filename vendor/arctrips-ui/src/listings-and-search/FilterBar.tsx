"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "../buttons-and-links";
import { Badge, Chip } from "../feedback-and-status";
import { Drawer } from "../overlays";
import { categoryMeta } from "../lib/categories";
import { formatCount } from "../lib/format";
import type { CategoryId } from "../lib/types";
import ActiveFilters from "./ActiveFilters";
import FilterGroups from "./FilterGroups";
import {
  activeItems,
  defaultGroups,
  emptyValues,
  fromGroupValues,
  noFilters,
  removeActive,
  toGroupValues,
  type FilterGroup,
  type FilterValue,
  type GroupValues,
} from "./filters";
import ViewToggle, { type ViewOption } from "./ViewToggle";

export type FilterBarProps = {
  /** The default filter set (categories, price, amenities, open dates). Leave out when the filters are your own groups. */
  value?: FilterValue;
  onChange?: (value: FilterValue) => void;
  /** The amenities in the default set. */
  amenityOptions?: string[];
  resultCount: number;
  /** For formatCount, for example ["place", "places"]. */
  resultNoun: [string, string];
  /** A slot for SortMenu. */
  end?: ReactNode;
  /** The kinds of listing shown as toggle chips, in order. None by default: a section of one vertical has no kind to pick. */
  categories?: CategoryId[];
  /** Your own filters as data. When set, the default set is not drawn and groupValues and onGroupChange carry the state. */
  groups?: FilterGroup[];
  groupValues?: GroupValues;
  onGroupChange?: (values: GroupValues) => void;
  /** toolbar keeps the filters in a drawer. rail draws a 288px rail beside children from lg. */
  layout?: "toolbar" | "rail";
  /** The results, drawn beside the rail. */
  children?: ReactNode;
  /** The Grid and Map toggle. Leave out the props for no toggle. */
  view?: string;
  onViewChange?: (view: string) => void;
  viewOptions?: ViewOption[];
  /** The page window after the count, for example "Showing 1 to 4". */
  window?: string;
  /** Keep the toolbar under the page header while scrolling, below lg. */
  sticky?: boolean;
};

type DrawerProps = {
  open: boolean;
  onClose: () => void;
  groups: FilterGroup[];
  values: GroupValues;
  commit: (values: GroupValues) => void;
  resultCount: number;
  resultNoun: [string, string];
};

/** The drawer keeps a draft, so nothing changes in the results until Show. */
function FiltersDrawer({ open, onClose, groups, values, commit, resultCount, resultNoun }: DrawerProps) {
  const [draft, setDraft] = useState<GroupValues>(values);
  const [invalid, setInvalid] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  // Start from the applied filters each time the drawer opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(values);
      setInvalid(false);
      setShowErrors(false);
    }
  }

  const show = () => {
    if (invalid) {
      setShowErrors(true);
      return;
    }
    commit(draft);
    onClose();
  };

  const active = activeItems(groups, draft).length;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      side="left"
      title="Filters"
      footer={
        <Button fullWidth onClick={show}>
          {`Show ${formatCount(resultCount, ...resultNoun)}`}
        </Button>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3">
          {active > 0 ? <Badge tone="brand">{`${active} on`}</Badge> : <span className="text-control text-neutral-600">No filters on</span>}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setDraft(emptyValues(groups));
              setInvalid(false);
              setShowErrors(false);
            }}
          >
            Clear all
          </Button>
        </div>
        <FilterGroups
          groups={groups}
          values={draft}
          idPrefix="drawer"
          showErrors={showErrors}
          onChange={(next, bad) => {
            setDraft(next);
            setInvalid(bad);
          }}
        />
      </div>
    </Drawer>
  );
}

/**
 * The filters, the count and the toolbar above results. In toolbar layout the
 * filters live in a left drawer. In rail layout they are a 288px rail beside
 * the results from lg and the same drawer below it. The filter set is open:
 * pass your own groups, or keep the default set.
 */
export default function FilterBar({
  value,
  onChange,
  amenityOptions = [],
  resultCount,
  resultNoun,
  end,
  categories = [],
  groups: groupsProp,
  groupValues,
  onGroupChange,
  layout = "toolbar",
  children,
  view,
  onViewChange,
  viewOptions,
  window: windowText,
  sticky = false,
}: FilterBarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const own = groupsProp !== undefined;
  const current = value ?? noFilters;
  const groups = groupsProp ?? defaultGroups(amenityOptions);
  const values = own ? (groupValues ?? emptyValues(groups)) : toGroupValues(current);

  const commit = (next: GroupValues) => {
    if (own) onGroupChange?.(next);
    else onChange?.(fromGroupValues(current, next));
  };

  const items = activeItems(groups, values);
  const rail = layout === "rail";

  const toggleCategory = (id: CategoryId) =>
    onChange?.({ ...current, categories: current.categories.includes(id) ? current.categories.filter((c) => c !== id) : [...current.categories, id] });

  const controls = (
    <div
      className={[
        "flex flex-col gap-3 md:flex-row md:items-center md:justify-between",
        sticky ? "max-lg:sticky max-lg:top-0 max-lg:z-20 max-lg:border-y max-lg:border-neutral-150 max-lg:bg-paper max-lg:py-2" : "",
      ].join(" ")}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <span className={rail ? "lg:hidden" : ""}>
          <Button variant="outline" size="sm" iconStart={SlidersHorizontal} onClick={() => setDrawerOpen(true)} ariaLabel={items.length > 0 ? `Filters, ${items.length} on` : "Filters"}>
            Filters
            {items.length > 0 ? <Badge>{String(items.length)}</Badge> : null}
          </Button>
        </span>
        {categories.length > 0 ? (
          <ul aria-label="Kinds of listing" className="flex flex-wrap gap-2">
            {categories.map((id) => (
              <li key={id}>
                <Chip icon={categoryMeta[id].icon} selected={current.categories.includes(id)} onToggle={() => toggleCategory(id)}>
                  {categoryMeta[id].plural}
                </Chip>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3 md:shrink-0 md:flex-nowrap">
        {view !== undefined && onViewChange ? <ViewToggle value={view} onChange={onViewChange} options={viewOptions} /> : null}
        {end}
      </div>
    </div>
  );

  const count = (
    <p aria-live="polite" className="text-control font-medium text-neutral-900 tabular-nums">
      {`${formatCount(resultCount, ...resultNoun)} found${windowText ? ` · ${windowText}` : ""}`}
    </p>
  );

  const active = (
    <ActiveFilters
      items={items.map((item) => ({ key: item.key, label: item.label, onRemove: () => commit(removeActive(groups, values, item)) }))}
      onClearAll={() => commit(emptyValues(groups))}
      hideClearFromLg={rail}
    />
  );

  const drawer = (
    <FiltersDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} groups={groups} values={values} commit={commit} resultCount={resultCount} resultNoun={resultNoun} />
  );

  if (!rail) {
    return (
      <div className="flex flex-col gap-4">
        {controls}
        {count}
        {active}
        {children}
        {drawer}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <aside aria-label="Filters" className="hidden rounded-card border border-neutral-150 bg-paper lg:block lg:w-72 lg:shrink-0">
        <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-4">
          <h2 className="flex items-center gap-2 text-subtitle font-semibold text-neutral-900">
            Filters
            {items.length > 0 ? <Badge tone="brand">{String(items.length)}</Badge> : null}
          </h2>
          {items.length > 0 ? (
            <Button variant="ghost" size="sm" onClick={() => commit(emptyValues(groups))}>
              Clear all
            </Button>
          ) : null}
        </div>
        <div className="border-t border-neutral-150">
          <FilterGroups groups={groups} values={values} idPrefix="rail" ruled onChange={(next, bad) => (bad ? undefined : commit(next))} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {controls}
        {count}
        {active}
        {children}
      </div>
      {drawer}
    </div>
  );
}
