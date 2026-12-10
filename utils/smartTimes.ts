import type { EnergyEntry, Period, UserSettings } from "@/types";

// Valid window for each period, in minutes of the day (matches the settings screen ranges).
const RANGE: Record<Period, [number, number]> = {
  morning: [5 * 60, 11 * 60 + 59],
  afternoon: [12 * 60, 18 * 60 + 59],
  night: [19 * 60, 23 * 60 + 59],
};
const FIELD = { morning: "morningTime", afternoon: "afternoonTime", night: "nightTime" } as const;
const MIN_SAMPLES = 5;
const LEAD = 15; // remind a bit before the usual time
const DAY = 86_400_000;

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/**
 * Reminder time per period: median time the user actually logs it (last 30 days),
 * minus 15 min, rounded to 5 min and kept inside the period. Missing = not enough data.
 */
export function smartTimes(entries: EnergyEntry[], now = Date.now()): Partial<Record<Period, string>> {
  const out: Partial<Record<Period, string>> = {};
  for (const period of Object.keys(RANGE) as Period[]) {
    const mins = entries
      .filter((e) => e.period === period && e.timestamp > now - 30 * DAY)
      .map((e) => {
        const d = new Date(e.timestamp);
        return d.getHours() * 60 + d.getMinutes();
      })
      .sort((a, b) => a - b);
    if (mins.length < MIN_SAMPLES) continue;
    const median = mins[Math.floor(mins.length / 2)];
    const [lo, hi] = RANGE[period];
    const target = Math.min(hi - (hi % 5), Math.max(lo, Math.round((median - LEAD) / 5) * 5));
    out[period] = hhmm(target);
  }
  return out;
}

/** Settings with reminder times replaced by the learned ones when smart reminders are on. */
export function withSmartTimes(settings: UserSettings, entries: EnergyEntry[], now = Date.now()): UserSettings {
  if (!settings.smartReminders) return settings;
  const smart = smartTimes(entries, now);
  const out = { ...settings };
  for (const [p, time] of Object.entries(smart) as [Period, string][]) out[FIELD[p]] = time;
  return out;
}
