// Self-check: yarn test
import assert from "node:assert/strict";
import { smartTimes, withSmartTimes } from "./smartTimes";

const now = new Date(2026, 11, 10, 23, 0).getTime();
const at = (daysAgo: number, h: number, m: number, period: string) => {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return { id: `${daysAgo}${period}`, date: "", period, score: 5, timestamp: d.getTime() } as any;
};

// Mornings around 07:40 -> remind 07:25. Nights at 19:05 -> clamped to 19:00.
const entries = [
  ...[1, 2, 3, 4, 5].map((d, i) => at(d, 7, 30 + i * 5, "morning")), // 07:30..07:50, median 07:40
  ...[1, 2, 3, 4, 5].map((d) => at(d, 19, 5, "night")),
  ...[1, 2, 3].map((d) => at(d, 14, 0, "afternoon")), // too few samples
  ...[40, 41, 42, 43, 44].map((d) => at(d, 13, 0, "afternoon")), // older than 30 days
];
assert.deepEqual(smartTimes(entries, now), { morning: "07:25", night: "19:00" });

const base = { energyGoal: 7, notificationsEnabled: true, morningTime: "08:00", afternoonTime: "14:00", nightTime: "20:00" };
assert.equal(withSmartTimes(base, entries, now), base); // off -> untouched
const s = withSmartTimes({ ...base, smartReminders: true }, entries, now);
assert.equal(s.afternoonTime, "14:00"); // no data -> keeps manual time
assert.equal(s.morningTime, "07:25");
assert.equal(s.nightTime, "19:00");

console.log("smartTimes ok");
