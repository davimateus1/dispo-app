import type { EnergyEntry } from "@/types";
import { getLocalDateKey } from "./dateUtils";
import { calculateStreak } from "./streakUtils";

export const FREEZE_COOLDOWN_DAYS = 7;

const daysAgo = (today: Date, n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return getLocalDateKey(d);
};

/** Last protection used within the cooldown window, if any. */
export function lastFreezeInCooldown(frozen: string[], today = new Date()) {
  const since = daysAgo(today, FREEZE_COOLDOWN_DAYS - 1);
  return frozen.filter((d) => d >= since).sort().pop() ?? null;
}

/**
 * Yesterday's date when protecting it would save a streak that is about to be lost,
 * and a protection is available (one per 7 days). Otherwise null.
 */
export function freezeCandidate(entries: EnergyEntry[], frozen: string[], today = new Date()): string | null {
  if (lastFreezeInCooldown(frozen, today)) return null;
  const yesterday = daysAgo(today, 1);
  if (frozen.includes(yesterday)) return null;
  const now = calculateStreak(entries, frozen, today);
  const saved = calculateStreak(entries, [...frozen, yesterday], today);
  // Only when yesterday is the gap: protecting it must bring back a streak.
  return saved > now ? yesterday : null;
}
