"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  AchievementState,
  CategoryDef,
  CoachComment,
  PracticeRecord,
  Statistics,
  UserSettings,
} from "@/types";
import { storage } from "./storage";
import { computeStatistics } from "./stats";
import { generateCoachComments } from "./coach";
import {
  evaluateAchievements,
  findNewlyUnlocked,
  ACHIEVEMENTS,
} from "./achievements";
import { DEFAULT_SETTINGS } from "./presets";

interface StoreValue {
  hydrated: boolean;
  records: PracticeRecord[];
  settings: UserSettings;
  stats: Statistics;
  coach: CoachComment[];
  achievements: AchievementState[];
  /** Achievement ids unlocked in the latest mutation (for celebration). */
  celebration: string[];
  clearCelebration: () => void;
  upsertRecord: (record: PracticeRecord) => void;
  deleteRecord: (id: string) => void;
  getRecord: (id: string) => PracticeRecord | undefined;
  getRecordByDate: (date: string) => PracticeRecord | undefined;
  updateSettings: (patch: Partial<UserSettings>) => void;
  upsertCategory: (category: CategoryDef) => void;
  deleteCategory: (id: string) => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [records, setRecords] = useState<PracticeRecord[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [celebration, setCelebration] = useState<string[]>([]);
  const firstLoad = useRef(true);

  // Hydrate from localStorage on mount (client only).
  useEffect(() => {
    setRecords(storage.loadRecords());
    setSettings(storage.loadSettings());
    setHydrated(true);
  }, []);

  // Persist records.
  useEffect(() => {
    if (!hydrated) return;
    storage.saveRecords(records);
  }, [records, hydrated]);

  // Persist settings.
  useEffect(() => {
    if (!hydrated) return;
    storage.saveSettings(settings);
  }, [settings, hydrated]);

  const stats = useMemo(() => computeStatistics(records), [records]);
  const coach = useMemo(
    () => generateCoachComments(records, stats),
    [records, stats],
  );
  const achievements = useMemo(
    () =>
      evaluateAchievements(
        { records, stats },
        settings.unlockedAchievements,
      ),
    [records, stats, settings.unlockedAchievements],
  );

  // Detect newly unlocked achievements after data changes and persist unlock time.
  useEffect(() => {
    if (!hydrated) return;
    const fresh = findNewlyUnlocked(
      { records, stats },
      settings.unlockedAchievements,
    );
    if (fresh.length === 0) return;

    const now = Date.now();
    setSettings((prev) => {
      const next = { ...prev.unlockedAchievements };
      for (const id of fresh) next[id] = now;
      return { ...prev, unlockedAchievements: next };
    });

    // Skip the celebration on the very first hydration so reopening the app
    // doesn't replay every past badge.
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    setCelebration(fresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, hydrated]);

  useEffect(() => {
    if (hydrated) firstLoad.current = false;
  }, [hydrated]);

  const upsertRecord = useCallback((record: PracticeRecord) => {
    setRecords((prev) => {
      const idx = prev.findIndex((r) => r.id === record.id);
      const next =
        idx >= 0
          ? prev.map((r) => (r.id === record.id ? record : r))
          : [record, ...prev];
      return [...next].sort((a, b) => (a.date < b.date ? 1 : -1));
    });
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const getRecord = useCallback(
    (id: string) => records.find((r) => r.id === id),
    [records],
  );

  const getRecordByDate = useCallback(
    (date: string) => records.find((r) => r.date === date),
    [records],
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const upsertCategory = useCallback((category: CategoryDef) => {
    setSettings((prev) => {
      const idx = prev.categories.findIndex((c) => c.id === category.id);
      const categories =
        idx >= 0
          ? prev.categories.map((c) => (c.id === category.id ? category : c))
          : [...prev.categories, category];
      return { ...prev, categories };
    });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setSettings((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id || !c.removable),
    }));
  }, []);

  const clearCelebration = useCallback(() => setCelebration([]), []);

  const resetAll = useCallback(() => {
    storage.clearAll();
    setRecords([]);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const value: StoreValue = {
    hydrated,
    records,
    settings,
    stats,
    coach,
    achievements,
    celebration,
    clearCelebration,
    upsertRecord,
    deleteRecord,
    getRecord,
    getRecordByDate,
    updateSettings,
    upsertCategory,
    deleteCategory,
    resetAll,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export { ACHIEVEMENTS };
