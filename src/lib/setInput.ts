/**
 * Set-based practice input model.
 *
 * Darts practice happens in 3-dart sets. Instead of typing throw/hit counts,
 * the user taps "how many of these 3 landed" after each set. We keep the
 * canonical `attempts`/`hits` totals (so stats & legacy data stay compatible)
 * and additionally track a `setLog` (hits per set) to power undo and accurate
 * set counts.
 *
 * Designed to be extended later by voice input / realtime auto-capture:
 * both just need to append to `setLog` (or set `base*` totals).
 */

export const THROWS_PER_SET = 3;

/** Working value for one practice item while editing a record. */
export interface SetItemValue {
  /** Hits per set recorded via the tap UI this/previous session. */
  setLog: number[];
  /** Pre-existing throws not represented in setLog (legacy data carry-over). */
  baseAttempts: number;
  baseHits: number;
}

export function emptyItemValue(): SetItemValue {
  return { setLog: [], baseAttempts: 0, baseHits: 0 };
}

export interface ItemTotals {
  sets: number;
  attempts: number;
  hits: number;
  rate: number | null; // 0..100
}

export function itemTotals(v: SetItemValue): ItemTotals {
  const setThrows = v.setLog.length * THROWS_PER_SET;
  const setHits = v.setLog.reduce((a, b) => a + b, 0);
  const attempts = v.baseAttempts + setThrows;
  const hits = v.baseHits + setHits;
  const sets = Math.floor(v.baseAttempts / THROWS_PER_SET) + v.setLog.length;
  return {
    sets,
    attempts,
    hits,
    rate: attempts > 0 ? (hits / attempts) * 100 : null,
  };
}

/** Append a completed set (number of hits 0..3). */
export function pushSet(v: SetItemValue, hits: number): SetItemValue {
  const clamped = Math.max(0, Math.min(THROWS_PER_SET, Math.round(hits)));
  return { ...v, setLog: [...v.setLog, clamped] };
}

/** Undo the most recent set. Falls back to no-op when only legacy data exists. */
export function undoSet(v: SetItemValue): SetItemValue {
  if (v.setLog.length === 0) return v;
  return { ...v, setLog: v.setLog.slice(0, -1) };
}

/** Rehydrate a working value from a stored entry (round-trips exactly). */
export function fromEntry(
  attempts: number,
  hits: number,
  setLog?: number[],
): SetItemValue {
  const log = setLog ?? [];
  const setHits = log.reduce((a, b) => a + b, 0);
  return {
    setLog: log,
    baseAttempts: Math.max(0, attempts - log.length * THROWS_PER_SET),
    baseHits: Math.max(0, hits - setHits),
  };
}
