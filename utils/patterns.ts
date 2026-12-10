import type { CustomHabit, EnergyEntry, HabitChecklist, Period } from "@/types";

// Pure statistics over the user's data. The LLM only interprets these
// numbers — it never computes them (models are bad at arithmetic).

export type HabitKey = Exclude<keyof HabitChecklist, "date" | "custom">;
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
  habit: string; // built-in HabitKey or a CustomHabit id
  label?: string; // custom habits carry their own name
  withAvg: number;
  withoutAvg: number;
  delta: number;
  daysWith: number;
  daysWithout: number;
}

/** Energy on days the habit was done vs not, strongest effect first. */
export function habitImpacts(
  entries: EnergyEntry[],
  habits: HabitChecklist[],
  custom: CustomHabit[] = []
): HabitImpact[] {
  const daily = dailyAverages(entries);
  const days = habits.filter((h) => daily[h.date] !== undefined);
  const all = [
    ...HABIT_KEYS.map((k) => ({ habit: k as string, label: undefined, done: (h: HabitChecklist) => h[k] })),
    ...custom.map((c) => ({ habit: c.id, label: c.name, done: (h: HabitChecklist) => !!h.custom?.[c.id] })),
  ];

  return all.flatMap(({ habit, label, done }) => {
    // Custom habits only count from the day they first appear, not as "not done" before they existed.
    const since = label ? days.filter(done).map((h) => h.date).sort()[0] : undefined;
    const pool = since ? days.filter((h) => h.date >= since) : days;
    const yes = pool.filter(done).map((h) => daily[h.date]);
    const no = pool.filter((h) => !done(h)).map((h) => daily[h.date]);
    if (yes.length < MIN_DAYS || no.length < MIN_DAYS) return [];
    const withAvg = round1(mean(yes));
    const withoutAvg = round1(mean(no));
    return [
      {
        habit,
        ...(label ? { label } : {}),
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
