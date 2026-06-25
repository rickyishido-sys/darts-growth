import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind-aware className combiner. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Crypto-free unique id (stable across environments). */
export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

/** Local YYYY-MM-DD for a Date (defaults to today). */
export function toISODate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Difference in whole days between two ISO date strings (a - b). */
export function dayDiff(a: string, b: string): number {
  const da = new Date(`${a}T00:00:00`).getTime();
  const db = new Date(`${b}T00:00:00`).getTime();
  return Math.round((da - db) / 86_400_000);
}

/** Safe percentage (hits/attempts * 100), null when no attempts. */
export function rate(hits: number, attempts: number): number | null {
  if (!attempts || attempts <= 0) return null;
  return (hits / attempts) * 100;
}

/** Format a number to fixed decimals, gracefully handling null. */
export function fmt(
  value: number | null | undefined,
  digits = 1,
  fallback = "—",
): string {
  if (value === null || value === undefined || Number.isNaN(value))
    return fallback;
  return value.toFixed(digits);
}

/** Format an ISO date for display (e.g. "6/26 (Fri)"). */
export function prettyDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return `${d.getMonth() + 1}/${d.getDate()} (${days[d.getDay()]})`;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
