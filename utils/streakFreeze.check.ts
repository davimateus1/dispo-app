// Self-check: yarn test
import assert from "node:assert/strict";
import { calculateStreak } from "./streakUtils";
import { freezeCandidate, lastFreezeInCooldown } from "./streakFreeze";
import { getLocalDateKey } from "./dateUtils";

const today = new Date(2026, 11, 10, 12);
const key = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return getLocalDateKey(d);
};
let id = 0;
const full = (n: number) =>
  ["morning", "afternoon", "night"].map((period) => ({ id: String(id++), date: key(n), period, score: 6, timestamp: 0 }) as any);

// 5 full days ending 2 days ago, yesterday missed -> streak lost.
const entries = [2, 3, 4, 5, 6].flatMap(full);
assert.equal(calculateStreak(entries, [], today), 0);
// Protecting yesterday keeps the 5 days (the frozen day itself doesn't count).
assert.equal(calculateStreak(entries, [key(1)], today), 5);
assert.equal(freezeCandidate(entries, [], today), key(1));

// Cooldown: one protection per 7 days.
assert.equal(freezeCandidate(entries, [key(4)], today), null);
assert.equal(lastFreezeInCooldown([key(4)], today), key(4));
assert.equal(lastFreezeInCooldown([key(7)], today), null);

// Nothing to save: yesterday complete, or no streak at all, or two days missed.
assert.equal(freezeCandidate([1, 2].flatMap(full), [], today), null);
assert.equal(freezeCandidate([], [], today), null);
assert.equal(freezeCandidate([3, 4].flatMap(full), [], today), null);

console.log("streakFreeze ok");
