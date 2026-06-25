import type {
  AchievementContext,
  AchievementDef,
  AchievementState,
  PracticeRecord,
  UserSettings,
} from "@/types";
import { clamp } from "./utils";

function countFlag(
  records: PracticeRecord[],
  flag: keyof PracticeRecord["achievements"],
): number {
  return records.filter((r) => r.achievements[flag]).length;
}

function bullRateReached(ctx: AchievementContext, target: number): boolean {
  return ctx.stats.daily.some(
    (d) => d.bullRate !== null && d.bullRate >= target,
  );
}

function t20RateReached(ctx: AchievementContext, target: number): boolean {
  return ctx.stats.daily.some((d) => {
    const v = d.tripleRates["T20"];
    return typeof v === "number" && v >= target;
  });
}

function bestBullRate(ctx: AchievementContext): number {
  return ctx.stats.daily.reduce(
    (max, d) => Math.max(max, d.bullRate ?? 0),
    0,
  );
}

function bestT20Rate(ctx: AchievementContext): number {
  return ctx.stats.daily.reduce(
    (max, d) => Math.max(max, d.tripleRates["T20"] ?? 0),
    0,
  );
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // -------- First-time --------
  {
    id: "first_hat_trick",
    title: "First Hat Trick",
    description: "初めてのHat Trickを達成",
    category: "first",
    rarity: "common",
    icon: "Target",
    check: (c) => countFlag(c.records, "hatTrick") > 0,
  },
  {
    id: "first_low_ton",
    title: "First Low Ton",
    description: "初めてのLow Tonを達成",
    category: "first",
    rarity: "common",
    icon: "Flame",
    check: (c) => countFlag(c.records, "lowTon") > 0,
  },
  {
    id: "first_ton80",
    title: "First TON80",
    description: "初めてのTON80を達成",
    category: "first",
    rarity: "legendary",
    icon: "Crown",
    special: true,
    check: (c) => countFlag(c.records, "ton80") > 0,
  },
  {
    id: "first_white_horse",
    title: "First White Horse",
    description: "初めてのWhite Horseを達成",
    category: "first",
    rarity: "epic",
    icon: "Sparkles",
    check: (c) => countFlag(c.records, "whiteHorse") > 0,
  },

  // -------- Streak --------
  {
    id: "streak_7",
    title: "7日連続",
    description: "7日連続で練習を記録",
    category: "streak",
    rarity: "common",
    icon: "Flame",
    check: (c) => c.stats.longestStreak >= 7,
    progress: (c) => clamp(c.stats.longestStreak / 7, 0, 1),
  },
  {
    id: "streak_30",
    title: "30日連続",
    description: "30日連続で練習を記録",
    category: "streak",
    rarity: "rare",
    icon: "Flame",
    check: (c) => c.stats.longestStreak >= 30,
    progress: (c) => clamp(c.stats.longestStreak / 30, 0, 1),
  },
  {
    id: "streak_100",
    title: "100日達成",
    description: "通算100日の練習を達成",
    category: "streak",
    rarity: "epic",
    icon: "CalendarCheck",
    check: (c) => c.stats.practiceDays >= 100,
    progress: (c) => clamp(c.stats.practiceDays / 100, 0, 1),
  },

  // -------- Accuracy --------
  {
    id: "bull_20",
    title: "Bull率 20%",
    description: "1日のBull率が20%以上",
    category: "accuracy",
    rarity: "common",
    icon: "Crosshair",
    check: (c) => bullRateReached(c, 20),
    progress: (c) => clamp(bestBullRate(c) / 20, 0, 1),
  },
  {
    id: "bull_30",
    title: "Bull率 30%",
    description: "1日のBull率が30%以上",
    category: "accuracy",
    rarity: "rare",
    icon: "Crosshair",
    check: (c) => bullRateReached(c, 30),
    progress: (c) => clamp(bestBullRate(c) / 30, 0, 1),
  },
  {
    id: "bull_40",
    title: "Bull率 40%",
    description: "1日のBull率が40%以上",
    category: "accuracy",
    rarity: "epic",
    icon: "Crosshair",
    check: (c) => bullRateReached(c, 40),
    progress: (c) => clamp(bestBullRate(c) / 40, 0, 1),
  },
  {
    id: "bull_50",
    title: "Bull率 50%",
    description: "1日のBull率が50%以上",
    category: "accuracy",
    rarity: "legendary",
    icon: "Crosshair",
    check: (c) => bullRateReached(c, 50),
    progress: (c) => clamp(bestBullRate(c) / 50, 0, 1),
  },
  {
    id: "t20_10",
    title: "T20率 10%",
    description: "1日のT20率が10%以上",
    category: "accuracy",
    rarity: "common",
    icon: "Target",
    check: (c) => t20RateReached(c, 10),
    progress: (c) => clamp(bestT20Rate(c) / 10, 0, 1),
  },
  {
    id: "t20_20",
    title: "T20率 20%",
    description: "1日のT20率が20%以上",
    category: "accuracy",
    rarity: "rare",
    icon: "Target",
    check: (c) => t20RateReached(c, 20),
    progress: (c) => clamp(bestT20Rate(c) / 20, 0, 1),
  },

  // -------- Volume --------
  {
    id: "throws_1000",
    title: "1000投達成",
    description: "通算1000投を達成",
    category: "volume",
    rarity: "common",
    icon: "Activity",
    check: (c) => c.stats.totalThrows >= 1000,
    progress: (c) => clamp(c.stats.totalThrows / 1000, 0, 1),
  },
  {
    id: "throws_5000",
    title: "5000投達成",
    description: "通算5000投を達成",
    category: "volume",
    rarity: "rare",
    icon: "Activity",
    check: (c) => c.stats.totalThrows >= 5000,
    progress: (c) => clamp(c.stats.totalThrows / 5000, 0, 1),
  },
  {
    id: "throws_10000",
    title: "10000投達成",
    description: "通算10000投を達成",
    category: "volume",
    rarity: "epic",
    icon: "Activity",
    check: (c) => c.stats.totalThrows >= 10000,
    progress: (c) => clamp(c.stats.totalThrows / 10000, 0, 1),
  },
];

/** Resolve the live unlocked/progress state for all achievements. */
export function evaluateAchievements(
  ctx: AchievementContext,
  unlocked: UserSettings["unlockedAchievements"],
): AchievementState[] {
  return ACHIEVEMENTS.map((def) => {
    const isUnlocked = def.check(ctx);
    return {
      ...def,
      unlocked: isUnlocked,
      unlockedAt: unlocked[def.id] ?? null,
      progressValue: isUnlocked ? 1 : def.progress ? def.progress(ctx) : 0,
    };
  });
}

/**
 * Returns the ids of achievements that are satisfied now but not yet recorded
 * in the unlocked map — i.e. freshly earned this evaluation.
 */
export function findNewlyUnlocked(
  ctx: AchievementContext,
  unlocked: UserSettings["unlockedAchievements"],
): string[] {
  return ACHIEVEMENTS.filter(
    (def) => def.check(ctx) && !(def.id in unlocked),
  ).map((d) => d.id);
}

export const RARITY_STYLES: Record<
  AchievementDef["rarity"],
  { ring: string; glow: string; label: string }
> = {
  common: { ring: "ring-white/20", glow: "rgba(255,255,255,0.25)", label: "Common" },
  rare: { ring: "ring-cyan-400/50", glow: "rgba(34,211,238,0.45)", label: "Rare" },
  epic: { ring: "ring-violet-400/60", glow: "rgba(167,139,250,0.5)", label: "Epic" },
  legendary: {
    ring: "ring-amber-300/70",
    glow: "rgba(245,196,81,0.6)",
    label: "Legendary",
  },
};
