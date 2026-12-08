import type { CategoryId } from "../lib/types";

export type FilterValue = {
  categories: CategoryId[];
  priceMin: number | null;
  priceMax: number | null;
  amenities: string[];
  openOnly: boolean;
};

export const noFilters: FilterValue = { categories: [], priceMin: null, priceMax: null, amenities: [], openOnly: false };

/** The price fields as typed, before they become numbers. */
export type PriceDraft = { priceMin: string; priceMax: string };
export type PriceErrors = Partial<Record<keyof PriceDraft, string>>;

const wholeDollars = /^\d+$/;

/** An empty field is no limit. Anything else must be whole dollars. */
export function parsePrice(text: string): number | null {
  const t = text.trim();
  return wholeDollars.test(t) ? Number(t) : null;
}

/** Same rules on change, on blur and on Show. Messages say what to do. */
export function validateFilters(draft: PriceDraft): PriceErrors {
  const errors: PriceErrors = {};
  const min = draft.priceMin.trim();
  const max = draft.priceMax.trim();
  if (min !== "" && !wholeDollars.test(min)) errors.priceMin = "Enter a whole number of dollars.";
  if (max !== "" && !wholeDollars.test(max)) errors.priceMax = "Enter a whole number of dollars.";
  if (!errors.priceMin && !errors.priceMax && min !== "" && max !== "" && Number(min) > Number(max)) {
    errors.priceMin = "The minimum is higher than the maximum.";
  }
  return errors;
}

/** How many of the filters behind the Filters button are on. Categories are chips, so they are not counted. */
export function moreFilterCount(value: FilterValue): number {
  return (value.priceMin !== null || value.priceMax !== null ? 1 : 0) + value.amenities.length + (value.openOnly ? 1 : 0);
}

/* ---- Open filter sets: groups passed as data ---- */

export type FilterOption = { value: string; label: string; /** A line under the label, for example "Closed boats only". */ hint?: string };

/** One group of filters. radio and select hold one value, checkbox holds many, range holds a minimum and a maximum. */
export type FilterGroup = {
  id: string;
  label: string;
  type: "radio" | "checkbox" | "select" | "range";
  options?: FilterOption[];
  /** A line under the group label. */
  hint?: string;
  /** Range only: the suffix on both fields, for example "CAD". "CAD" also formats chips as money. */
  unit?: string;
};

export type RangeValue = { min: string; max: string };
/** radio and select: the chosen value, "" for none. checkbox: the chosen values. range: the two fields as typed. */
export type GroupValue = string | string[] | RangeValue;
export type GroupValues = Record<string, GroupValue>;

const isRange = (v: GroupValue | undefined): v is RangeValue => typeof v === "object" && v !== null && !Array.isArray(v);

export function emptyValue(group: FilterGroup): GroupValue {
  if (group.type === "checkbox") return [];
  if (group.type === "range") return { min: "", max: "" };
  return "";
}

export function emptyValues(groups: FilterGroup[]): GroupValues {
  return Object.fromEntries(groups.map((g) => [g.id, emptyValue(g)]));
}

/** The default set: a price range, amenities and open dates. Keeps the original FilterBar props working. */
export function defaultGroups(amenityOptions: string[]): FilterGroup[] {
  return [
    { id: "price", label: "Price", type: "range", unit: "CAD", hint: "In Canadian dollars. Leave a field empty for no limit." },
    ...(amenityOptions.length > 0 ? [{ id: "amenities", label: "Amenities", type: "checkbox" as const, options: amenityOptions.map((a) => ({ value: a, label: a })) }] : []),
    { id: "open", label: "Availability", type: "checkbox", options: [{ value: "open", label: "Only listings with open dates" }] },
  ];
}

export function toGroupValues(value: FilterValue): GroupValues {
  return {
    price: { min: value.priceMin === null ? "" : String(value.priceMin), max: value.priceMax === null ? "" : String(value.priceMax) },
    amenities: value.amenities,
    open: value.openOnly ? ["open"] : [],
  };
}

export function fromGroupValues(prev: FilterValue, values: GroupValues): FilterValue {
  const price = values.price;
  const open = values.open;
  const amenities = values.amenities;
  return {
    ...prev,
    priceMin: isRange(price) ? parsePrice(price.min) : null,
    priceMax: isRange(price) ? parsePrice(price.max) : null,
    amenities: Array.isArray(amenities) ? amenities : [],
    openOnly: Array.isArray(open) && open.includes("open"),
  };
}

/** The range fields as the price validator reads them. */
export function rangeErrors(range: RangeValue): PriceErrors {
  return validateFilters({ priceMin: range.min, priceMax: range.max });
}

export type ActiveItem = { key: string; groupId: string; label: string; optionValue?: string };

const dollars = (text: string, unit?: string) => (unit === "CAD" ? `$${Number(text).toLocaleString("en-CA")}` : unit ? `${text} ${unit}` : text);

/** One entry per applied filter, for the removable chips and the count. */
export function activeItems(groups: FilterGroup[], values: GroupValues): ActiveItem[] {
  const items: ActiveItem[] = [];
  for (const g of groups) {
    const v = values[g.id];
    if (g.type === "range" && isRange(v)) {
      const min = v.min.trim();
      const max = v.max.trim();
      if (min === "" && max === "") continue;
      const text = min !== "" && max !== "" ? `${dollars(min, g.unit)} to ${dollars(max, g.unit)}` : min !== "" ? `From ${dollars(min, g.unit)}` : `Up to ${dollars(max, g.unit)}`;
      items.push({ key: g.id, groupId: g.id, label: text });
    } else if (g.type === "checkbox" && Array.isArray(v)) {
      for (const o of g.options ?? []) if (v.includes(o.value)) items.push({ key: `${g.id}:${o.value}`, groupId: g.id, optionValue: o.value, label: o.label });
    } else if (typeof v === "string" && v !== "") {
      const o = g.options?.find((x) => x.value === v);
      items.push({ key: g.id, groupId: g.id, label: o?.label ?? v });
    }
  }
  return items;
}

/** The values with one chip removed. */
export function removeActive(groups: FilterGroup[], values: GroupValues, item: ActiveItem): GroupValues {
  const g = groups.find((x) => x.id === item.groupId);
  if (!g) return values;
  const v = values[g.id];
  if (g.type === "checkbox" && Array.isArray(v) && item.optionValue !== undefined) return { ...values, [g.id]: v.filter((x) => x !== item.optionValue) };
  return { ...values, [g.id]: emptyValue(g) };
}
