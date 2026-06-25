// =============================================================
// Darts Growth - Core domain types
// All data is stored locally (localStorage) for the MVP.
// The shapes below are intentionally Supabase-friendly:
//  - every entity has a string `id`
//  - timestamps are stored as epoch millis
//  - records are flat and JSON-serialisable
// =============================================================

/** How a practice category collects data. */
export type CategoryType =
  | "bull" // 投数 / ヒット数 -> Bull率
  | "triple" // T20..T15 success rate
  | "double" // D20..D1 success rate
  | "cricket" // per-number cricket practice
  | "custom"; // user defined hit/attempt category

/** A single template item inside a category definition (e.g. "T20"). */
export interface CategoryItemDef {
  id: string;
  label: string;
}

/** An editable category definition (presets + user additions). */
export interface CategoryDef {
  id: string;
  name: string;
  type: CategoryType;
  /** Accent color key used by the UI. */
  accent: "blue" | "green" | "gold" | "red" | "purple";
  items: CategoryItemDef[];
  /** Preset core categories cannot be deleted, only edited. */
  removable: boolean;
}

/** A recorded attempts/hits entry for one item on one day. */
export interface HitEntry {
  id: string;
  categoryId: string;
  categoryName: string;
  categoryType: CategoryType;
  itemId: string;
  label: string;
  attempts: number;
  hits: number;
  /** Number of 3-dart sets recorded (set-based input). Optional/legacy-safe. */
  sets?: number;
  /** Hits-per-set log (e.g. [0,1,2,3]); enables undo & exact set count. */
  setLog?: number[];
}

/** Game-mode results recorded for a day. */
export interface GameStats {
  countUp?: number | null;
  zeroOneAverage?: number | null; // 01 Average
  first9Average?: number | null; // First9 Average
  cricketMpr?: number | null; // Cricket MPR
  rating?: number | null;
}

/** Per-day achievement check flags (player self-reported). */
export interface AchievementFlags {
  hatTrick: boolean;
  lowTon: boolean;
  ton80: boolean;
  whiteHorse: boolean;
}

// ---------------- Phase 2: Image attachment & analysis ----------------

export type PracticeImageType = "dartslive3" | "board_photo" | "other";

/** A single detected impact point from image analysis. */
export interface HitPoint {
  id: string;
  /** Position as a 0..1 fraction of the image (for overlay rendering). */
  x: number;
  y: number;
  /** Board-centered coordinates: -1..1, +x = right, +y = up. */
  normalizedX: number;
  normalizedY: number;
  confidence: number; // 0..1
}

export type BiasDirection =
  | "center"
  | "right"
  | "left"
  | "up"
  | "down"
  | "upper_right"
  | "upper_left"
  | "lower_right"
  | "lower_left";

/** Result of analysing a DARTSLIVE3 impact image (beta / estimate). */
export interface HitImageAnalysis {
  id: string;
  imageId: string;
  detectedHits: HitPoint[];
  hitCount: number;
  /** Mean impact position, board-centered normalized (-1..1). */
  averageX: number;
  averageY: number;
  /** Standard deviation of impact positions (normalized units). */
  spreadX: number;
  spreadY: number;
  biasDirection: BiasDirection;
  /** Estimated grouping index 0..100 (whole-image dispersion based). */
  groupingScore: number;
  confidence: number; // 0..1
  comment: string;
  createdAt: number;
}

/** An image attached to a practice record. */
export interface PracticeImage {
  id: string;
  type: PracticeImageType;
  name: string;
  dataUrl: string;
  createdAt: number;
  analysis?: HitImageAnalysis;
}

/** A single day's practice record. */
export interface PracticeRecord {
  id: string;
  date: string; // YYYY-MM-DD (local)
  entries: HitEntry[];
  game: GameStats;
  achievements: AchievementFlags;
  note: string;
  /** Phase 2: optional attached images. Older records may omit this. */
  images?: PracticeImage[];
  createdAt: number;
  updatedAt: number;
}

/** User-level settings & editable structures. */
export interface UserSettings {
  displayName: string;
  categories: CategoryDef[];
  /** achievementId -> unlock timestamp (ms). */
  unlockedAchievements: Record<string, number>;
}

// ---------------- Statistics ----------------

export interface DailyStat {
  date: string;
  bullRate: number | null; // 0..100
  tripleRates: Record<string, number | null>; // e.g. { T20: 12.5 }
  rating: number | null;
  average: number | null; // 01 average
  first9: number | null;
  mpr: number | null;
  totalThrows: number;
}

export interface Statistics {
  currentRating: number | null;
  bullRate: number | null; // overall recent
  t20Rate: number | null;
  practiceDays: number;
  currentStreak: number;
  longestStreak: number;
  weeklyCount: number;
  totalThrows: number;
  totalHits: number;
  daily: DailyStat[];
}

// ---------------- Coach ----------------

export type CoachTone = "positive" | "tip" | "celebrate" | "neutral";

export interface CoachComment {
  id: string;
  text: string;
  tone: CoachTone;
  createdAt: number;
}

// ---------------- Achievements ----------------

export type AchievementCategory = "first" | "streak" | "accuracy" | "volume";
export type AchievementRarity = "common" | "rare" | "epic" | "legendary";

/** Context handed to achievement evaluators. */
export interface AchievementContext {
  records: PracticeRecord[];
  stats: Statistics;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  /** Lucide icon name. */
  icon: string;
  /** Returns true when the achievement condition is satisfied. */
  check: (ctx: AchievementContext) => boolean;
  /** Optional progress value 0..1 for locked badges. */
  progress?: (ctx: AchievementContext) => number;
  /** TON80 etc. trigger a special celebration. */
  special?: boolean;
}

export interface AchievementState extends AchievementDef {
  unlocked: boolean;
  unlockedAt: number | null;
  progressValue: number; // 0..1
}

// Time-range selector used by Analytics.
export type RangeKey = "7" | "30" | "90" | "all";
