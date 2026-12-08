/**
 * The one place a listing category turns into an icon and a label. No colour
 * ever identifies a category. Use these everywhere: cards, filters, badges,
 * headings.
 */
import { BedDouble, Fish, Mountain, Sailboat, Waves, type LucideIcon } from "lucide-react";
import type { CategoryId } from "./types";

export const categoryMeta: Record<CategoryId, { label: string; plural: string; icon: LucideIcon }> = {
  stay: { label: "Stay", plural: "Stays", icon: BedDouble },
  charter: { label: "Fishing charter", plural: "Fishing charters", icon: Fish },
  whale: { label: "Whale watching", plural: "Whale watching", icon: Waves },
  paddle: { label: "Kayaking", plural: "Kayaking", icon: Sailboat },
  activity: { label: "Activity", plural: "Other activities", icon: Mountain },
};

export const categoryOrder: CategoryId[] = ["stay", "charter", "whale", "paddle", "activity"];
