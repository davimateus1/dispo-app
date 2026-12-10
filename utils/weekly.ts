import type { EnergyEntry, Period } from "@/types";
import { getLocalDateKey } from "./dateUtils";
import { dailyAverages, periodAverages } from "./patterns";

const round1 = (x: number) => Math.round(x * 10) / 10;
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export interface WeeklySummary {
  days: string[]; // the 7 date keys, oldest first
  average: number | null;
  previousAverage: number | null;
  delta: number | null;
  daysLogged: number;
  fullDays: number; // days with all 3 periods
  best: { date: string; average: number } | null;
  bestPeriod: Period | null;
  weakestPeriod: Period | null;
}

const lastDays = (end: Date, n: number, skip = 0) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date(end);
    d.setDate(d.getDate() - skip - (n - 1 - i));
    return getLocalDateKey(d);
  });

/** Rolling 7 days ending `today` (on Sunday: Mon–Sun) vs the 7 before. */
export function weeklySummary(entries: EnergyEntry[], today = new Date()): WeeklySummary {
  const days = lastDays(today, 7);
  const prevDays = new Set(lastDays(today, 7, 7));
  const inWeek = entries.filter((e) => days.includes(e.date));
  const daily = dailyAverages(inWeek);
  const avg = mean(inWeek.map((e) => e.score));
  const prev = mean(entries.filter((e) => prevDays.has(e.date)).map((e) => e.score));

  const best = Object.entries(daily).sort((a, b) => b[1] - a[1])[0];
  const periods = Object.entries(periodAverages(inWeek)).filter(([, v]) => v !== null) as [Period, number][];
  periods.sort((a, b) => b[1] - a[1]);

  return {
    days,
    average: avg === null ? null : round1(avg),
    previousAverage: prev === null ? null : round1(prev),
    delta: avg === null || prev === null ? null : round1(avg - prev),
    daysLogged: Object.keys(daily).length,
    fullDays: days.filter((d) => new Set(inWeek.filter((e) => e.date === d).map((e) => e.period)).size === 3).length,
    best: best ? { date: best[0], average: round1(best[1]) } : null,
    bestPeriod: periods.length > 1 ? periods[0][0] : null,
    weakestPeriod: periods.length > 1 ? periods[periods.length - 1][0] : null,
  };
}

/** Next week's goal: consistency first, then the weakest period. */
export function nextWeekGoal(s: WeeklySummary): { key: "consistency" | "period" | "keep"; count?: number; period?: Period } {
  if (s.fullDays < 5) return { key: "consistency", count: Math.min(7, s.fullDays + 2) };
  if (s.weakestPeriod) return { key: "period", period: s.weakestPeriod };
  return { key: "keep" };
}
