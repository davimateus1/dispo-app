// Self-check: yarn test
import assert from "node:assert/strict";
import { calculateStreak } from "./streakUtils";
import { getLocalDateKey } from "./dateUtils";
import { tierFor, nextTier } from "./streakTiers";
import { dailyAverages } from "./patterns";

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return getLocalDateKey(d);
};
let id = 0;
const fullDay = (n: number) =>
  (["morning", "afternoon", "night"] as const).map((period) => ({
    id: String(id++),
    date: daysAgo(n),
    period,
    score: 6,
    timestamp: 0,
  }));

// Three complete days ending yesterday, today still open -> streak survives.
assert.equal(calculateStreak([...fullDay(1), ...fullDay(2), ...fullDay(3)]), 3);
// Today complete counts too.
assert.equal(calculateStreak([...fullDay(0), ...fullDay(1)]), 2);
// A gap breaks it.
assert.equal(calculateStreak([...fullDay(1), ...fullDay(3)]), 1);
// A day with only 2 periods doesn't count.
assert.equal(calculateStreak([...fullDay(1).slice(0, 2), ...fullDay(2)]), 0);
assert.equal(calculateStreak([]), 0);

// Tiers: thresholds and "next" goal.
assert.equal(tierFor(0).id, "out");
assert.equal(tierFor(1).id, "spark");
assert.equal(tierFor(13).id, "flame");
assert.equal(tierFor(34).id, "blaze");
assert.equal(tierFor(500).id, "legend");
assert.equal(nextTier(34)?.id, "comet");
assert.equal(nextTier(150), null);

// Daily average = mean of what was logged (regression: used to divide by 3).
const avg = dailyAverages([
  { id: "a", date: "2026-12-01", period: "morning", score: 8, timestamp: 0 },
]);
assert.equal(avg["2026-12-01"], 8);

console.log("streak ok");
