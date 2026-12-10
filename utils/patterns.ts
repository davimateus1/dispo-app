import type { EnergyEntry, HabitChecklist, Period } from "@/types";

// Pure statistics over the user's data. The LLM only interprets these
// numbers — it never computes them (models are bad at arithmetic).

export type HabitKey = Exclude<keyof HabitChecklist, "date">;
export const HABIT_KEYS: HabitKey[] = [
  "hydration",
  "mealQuality",
  "movement",
  "focusBlock",
];

const MIN_DAYS = 3; // per group, below this a difference is just noise

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const round1 = (x: number) => Math.round(x * 10) / 10;

/** Mean of the scores actually logged each day: { "2026-12-01": 6.5 } */
export function dailyAverages(entries: EnergyEntry[]): Record<string, number> {
  const byDay: Record<string, number[]> = {};
  for (const e of entries) (byDay[e.date] ??= []).push(e.score);
  const out: Record<string, number> = {};
  for (const [d, s] of Object.entries(byDay)) out[d] = mean(s);
  return out;
}

export interface HabitImpact {
  habit: HabitKey;
  withAvg: number;
  withoutAvg: number;
  delta: number;
  daysWith: number;
  daysWithout: number;
}

/** Energy on days the habit was done vs not, strongest effect first. */
export function habitImpacts(
  entries: EnergyEntry[],
  habits: HabitChecklist[]
): HabitImpact[] {
  const daily = dailyAverages(entries);
  const days = habits.filter((h) => daily[h.date] !== undefined);

  return HABIT_KEYS.flatMap((habit) => {
    const yes = days.filter((h) => h[habit]).map((h) => daily[h.date]);
    const no = days.filter((h) => !h[habit]).map((h) => daily[h.date]);
    if (yes.length < MIN_DAYS || no.length < MIN_DAYS) return [];
    const withAvg = round1(mean(yes));
    const withoutAvg = round1(mean(no));
    return [
      {
        habit,
        withAvg,
        withoutAvg,
        delta: round1(withAvg - withoutAvg),
        daysWith: yes.length,
        daysWithout: no.length,
      },
    ];
  }).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

/** Average energy per weekday (0 = Sunday), null when no data. */
export function weekdayAverages(entries: EnergyEntry[]): (number | null)[] {
  const daily = dailyAverages(entries);
  const buckets: number[][] = [[], [], [], [], [], [], []];
  for (const [date, avg] of Object.entries(daily)) {
    buckets[new Date(date + "T00:00:00").getDay()].push(avg);
  }
  return buckets.map((b) => (b.length >= 2 ? round1(mean(b)) : null));
}

/** Average energy per period of the day, null when no data. */
export function periodAverages(
  entries: EnergyEntry[]
): Record<Period, number | null> {
  const avg = (p: Period) => {
    const s = entries.filter((e) => e.period === p).map((e) => e.score);
    return s.length ? round1(mean(s)) : null;
  };
  return { morning: avg("morning"), afternoon: avg("afternoon"), night: avg("night") };
}
