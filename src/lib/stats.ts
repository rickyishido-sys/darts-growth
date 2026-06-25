import type {
  DailyStat,
  PracticeRecord,
  RangeKey,
  Statistics,
} from "@/types";
import { dayDiff, rate, toISODate } from "./utils";

/** Aggregate hits/attempts for a given category type across one record. */
function sumByType(record: PracticeRecord, type: string) {
  return record.entries
    .filter((e) => e.categoryType === type)
    .reduce(
      (acc, e) => {
        acc.attempts += e.attempts;
        acc.hits += e.hits;
        return acc;
      },
      { attempts: 0, hits: 0 },
    );
}

/** Triple rates per label (T20, T19, ...) for a record. */
function tripleRates(record: PracticeRecord): Record<string, number | null> {
  const map: Record<string, { a: number; h: number }> = {};
  for (const e of record.entries) {
    if (e.categoryType !== "triple") continue;
    const key = e.label.toUpperCase();
    map[key] = map[key] ?? { a: 0, h: 0 };
    map[key].a += e.attempts;
    map[key].h += e.hits;
  }
  const out: Record<string, number | null> = {};
  for (const [k, v] of Object.entries(map)) out[k] = rate(v.h, v.a);
  return out;
}

export function recordTotalThrows(record: PracticeRecord): number {
  return record.entries.reduce((acc, e) => acc + e.attempts, 0);
}

export function recordTotalHits(record: PracticeRecord): number {
  return record.entries.reduce((acc, e) => acc + e.hits, 0);
}

/** Build a per-day stat point from a record. */
export function toDailyStat(record: PracticeRecord): DailyStat {
  const bull = sumByType(record, "bull");
  return {
    date: record.date,
    bullRate: rate(bull.hits, bull.attempts),
    tripleRates: tripleRates(record),
    rating: record.game.rating ?? null,
    average: record.game.zeroOneAverage ?? null,
    first9: record.game.first9Average ?? null,
    mpr: record.game.cricketMpr ?? null,
    totalThrows: recordTotalThrows(record),
  };
}

/** Most recent non-null value of a daily field. */
function latest<T>(daily: DailyStat[], pick: (d: DailyStat) => T | null): T | null {
  // daily is sorted ascending by date here.
  for (let i = daily.length - 1; i >= 0; i--) {
    const v = pick(daily[i]);
    if (v !== null && v !== undefined) return v;
  }
  return null;
}

function computeStreaks(dates: string[]): { current: number; longest: number } {
  if (dates.length === 0) return { current: 0, longest: 0 };
  const unique = Array.from(new Set(dates)).sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    if (dayDiff(unique[i], unique[i - 1]) === 1) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 1;
    }
  }

  // Current streak: count back from today (or yesterday) consecutively.
  const today = toISODate();
  const set = new Set(unique);
  let current = 0;
  const last = unique[unique.length - 1];
  const gapFromToday = dayDiff(today, last);
  if (gapFromToday <= 1) {
    const cursor = new Date(`${last}T00:00:00`);
    while (set.has(toISODate(cursor))) {
      current += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }
  return { current, longest };
}

export function computeStatistics(records: PracticeRecord[]): Statistics {
  const ascending = [...records].sort((a, b) => (a.date < b.date ? -1 : 1));
  const daily = ascending.map(toDailyStat);

  const totalThrows = records.reduce((acc, r) => acc + recordTotalThrows(r), 0);
  const totalHits = records.reduce((acc, r) => acc + recordTotalHits(r), 0);

  // Overall bull / t20 rate (weighted across all records).
  let bullA = 0,
    bullH = 0,
    t20A = 0,
    t20H = 0;
  for (const r of records) {
    for (const e of r.entries) {
      if (e.categoryType === "bull") {
        bullA += e.attempts;
        bullH += e.hits;
      }
      if (e.categoryType === "triple" && e.label.toUpperCase() === "T20") {
        t20A += e.attempts;
        t20H += e.hits;
      }
    }
  }

  const dates = records.map((r) => r.date);
  const { current, longest } = computeStreaks(dates);

  const today = toISODate();
  const weeklyCount = records.filter((r) => dayDiff(today, r.date) < 7 && dayDiff(today, r.date) >= 0).length;

  return {
    currentRating: latest(daily, (d) => d.rating),
    bullRate: rate(bullH, bullA),
    t20Rate: rate(t20H, t20A),
    practiceDays: new Set(dates).size,
    currentStreak: current,
    longestStreak: longest,
    weeklyCount,
    totalThrows,
    totalHits,
    daily,
  };
}

/** Filter daily stats by selected range. */
export function filterByRange(daily: DailyStat[], range: RangeKey): DailyStat[] {
  if (range === "all") return daily;
  const days = Number(range);
  const today = toISODate();
  return daily.filter((d) => dayDiff(today, d.date) < days);
}
