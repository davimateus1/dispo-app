// Self-check: yarn test
import assert from "node:assert/strict";
import { weeklySummary, nextWeekGoal } from "./weekly";

const today = new Date(2026, 11, 13); // Sunday
const e = (day: number, period: string, score: number) =>
  ({ id: `${day}${period}`, date: `2026-12-${String(day).padStart(2, "0")}`, period, score, timestamp: day }) as any;

const entries = [
  // this week (7..13): day 7 full, afternoons weak
  e(7, "morning", 8), e(7, "afternoon", 4), e(7, "night", 6),
  e(10, "morning", 9), e(10, "afternoon", 5),
  // previous week (Nov 30..Dec 6)
  e(1, "morning", 4), e(2, "morning", 4),
  // outside both windows: ignored
  { ...e(1, "night", 10), date: "2026-11-20" },
];

const s = weeklySummary(entries, today);
assert.equal(s.days[0], "2026-12-07");
assert.equal(s.days[6], "2026-12-13");
assert.equal(s.average, 6.4); // (8+4+6+9+5)/5
assert.equal(s.previousAverage, 4);
assert.equal(s.delta, 2.4);
assert.equal(s.daysLogged, 2);
assert.equal(s.fullDays, 1);
assert.deepEqual(s.best, { date: "2026-12-10", average: 7 });
assert.equal(s.bestPeriod, "morning");
assert.equal(s.weakestPeriod, "afternoon");
assert.deepEqual(nextWeekGoal(s), { key: "consistency", count: 3 });
assert.deepEqual(nextWeekGoal({ ...s, fullDays: 6 }), { key: "period", period: "afternoon" });

const empty = weeklySummary([], today);
assert.equal(empty.average, null);
assert.equal(empty.delta, null);
assert.equal(empty.best, null);

console.log("weekly ok");
