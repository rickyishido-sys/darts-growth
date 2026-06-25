import type { PracticeRecord, UserSettings } from "@/types";
import { DEFAULT_SETTINGS, PRESET_CATEGORIES } from "./presets";

// Bump when the persisted schema changes; a tiny migration shim lives below.
const SCHEMA_VERSION = 1;

const KEYS = {
  version: "dg:version",
  records: "dg:records",
  settings: "dg:settings",
} as const;

const isBrowser = () => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota or privacy-mode errors are swallowed; the app stays usable in-memory.
  }
}

function ensureVersion() {
  if (!isBrowser()) return;
  const v = read<number>(KEYS.version, 0);
  if (v !== SCHEMA_VERSION) {
    write(KEYS.version, SCHEMA_VERSION);
  }
}

export const storage = {
  loadRecords(): PracticeRecord[] {
    ensureVersion();
    const records = read<PracticeRecord[]>(KEYS.records, []);
    return [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
  },

  saveRecords(records: PracticeRecord[]): void {
    write(KEYS.records, records);
  },

  loadSettings(): UserSettings {
    ensureVersion();
    const stored = read<UserSettings | null>(KEYS.settings, null);
    if (!stored) return { ...DEFAULT_SETTINGS };
    // Merge so newly-shipped preset categories appear for existing users.
    const existingIds = new Set(stored.categories?.map((c) => c.id));
    const merged = [
      ...(stored.categories ?? []),
      ...PRESET_CATEGORIES.filter((c) => !existingIds.has(c.id)),
    ].map((cat) => {
      // Migration: unify Bull (drop legacy "Bull100", rename to "Bull").
      if (cat.id === "cat_bull") {
        return {
          ...cat,
          items: [{ id: "bull_practice", label: "Bull" }],
        };
      }
      return cat;
    });
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      categories: merged.length ? merged : PRESET_CATEGORIES,
      unlockedAchievements: stored.unlockedAchievements ?? {},
    };
  },

  saveSettings(settings: UserSettings): void {
    write(KEYS.settings, settings);
  },

  exportAll(): string {
    return JSON.stringify(
      {
        version: SCHEMA_VERSION,
        records: this.loadRecords(),
        settings: this.loadSettings(),
      },
      null,
      2,
    );
  },

  clearAll(): void {
    if (!isBrowser()) return;
    window.localStorage.removeItem(KEYS.records);
    window.localStorage.removeItem(KEYS.settings);
  },
};
