export type SortKey = "recommended" | "price-low" | "price-high" | "rating";

/** No label holds a colon, so the trigger reads "Sort: Lowest price" with one. */
export const sortLabels: Record<SortKey, string> = {
  recommended: "Recommended",
  "price-low": "Lowest price",
  "price-high": "Highest price",
  rating: "Highest rated",
};

export const sortOrder: SortKey[] = ["recommended", "price-low", "price-high", "rating"];
