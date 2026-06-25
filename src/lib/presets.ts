import type { CategoryDef, UserSettings } from "@/types";

/**
 * Default (preset) practice categories. Users can edit these and add their own.
 * Core presets are not removable, but their items can be changed.
 */
export const PRESET_CATEGORIES: CategoryDef[] = [
  {
    id: "cat_bull",
    name: "Bull",
    type: "bull",
    accent: "gold",
    removable: false,
    items: [
      { id: "bull_practice", label: "Bull Practice" },
      { id: "bull_100", label: "Bull100" },
    ],
  },
  {
    id: "cat_triple",
    name: "Triple",
    type: "triple",
    accent: "blue",
    removable: false,
    items: [
      { id: "t20", label: "T20" },
      { id: "t19", label: "T19" },
      { id: "t18", label: "T18" },
      { id: "t17", label: "T17" },
      { id: "t16", label: "T16" },
      { id: "t15", label: "T15" },
    ],
  },
  {
    id: "cat_double",
    name: "Double",
    type: "double",
    accent: "green",
    removable: false,
    items: [
      { id: "d20", label: "D20" },
      { id: "d16", label: "D16" },
      { id: "d10", label: "D10" },
      { id: "d8", label: "D8" },
      { id: "d1", label: "D1" },
    ],
  },
  {
    id: "cat_cricket",
    name: "Cricket Practice",
    type: "cricket",
    accent: "purple",
    removable: false,
    items: [
      { id: "ck_t20", label: "T20" },
      { id: "ck_t19", label: "T19" },
      { id: "ck_t18", label: "T18" },
      { id: "ck_t17", label: "T17" },
      { id: "ck_t16", label: "T16" },
      { id: "ck_t15", label: "T15" },
    ],
  },
];

export const DEFAULT_SETTINGS: UserSettings = {
  displayName: "Player",
  categories: PRESET_CATEGORIES,
  unlockedAchievements: {},
};

export const ACCENT_HEX: Record<CategoryDef["accent"], string> = {
  blue: "#22d3ee",
  green: "#34d399",
  gold: "#f5c451",
  red: "#f87171",
  purple: "#a78bfa",
};
