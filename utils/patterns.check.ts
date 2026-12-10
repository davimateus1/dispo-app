// Self-check: node --experimental-strip-types utils/patterns.check.ts
import assert from "node:assert/strict";
import { habitImpacts, weekdayAverages, periodAverages } from "./patterns.ts";

const day = (n: number) => `2026-11-${String(n).padStart(2, "0")}`;
const entry = (d: number, score: number, period = "morning") =>
  ({ id: `${d}${period}`, date: day(d), period, score, timestamp: d }) as any;
const habit = (d: number, movement: boolean) =>
  ({ date: day(d), hydration: true, mealQuality: d % 2 === 0, movement, focusBlock: false }) as any;

// Days 1-4 with movement score 8, days 5-8 without score 5.
const entries = [1, 2, 3, 4].map((d) => entry(d, 8)).concat([5, 6, 7, 8].map((d) => entry(d, 5)));
const habits = [1, 2, 3, 4].map((d) => habit(d, true)).concat([5, 6, 7, 8].map((d) => habit(d, false)));

const impacts = habitImpacts(entries, habits);
const movement = impacts.find((i) => i.habit === "movement")!;
assert.equal(movement.delta, 3);
assert.equal(movement.daysWith, 4);
// hydration done every day: no comparison group -> excluded. focusBlock never done -> excluded.
assert.ok(!impacts.some((i) => i.habit === "hydration" || i.habit === "focusBlock"));
assert.equal(impacts[0].habit, "movement"); // strongest first
// habit days without any energy entry are ignored
assert.deepEqual(habitImpacts([], habits), []);

assert.equal(weekdayAverages(entries).length, 7);
assert.deepEqual(periodAverages([entry(1, 4), entry(1, 6, "night")]), { morning: 4, afternoon: null, night: 6 });

console.log("patterns ok");
