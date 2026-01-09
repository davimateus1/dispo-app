export type Period = "morning" | "afternoon" | "night";
export type ThemeMode = "light" | "dark";

export interface EnergyEntry {
  id: string;
  date: string;
  period: Period;
  score: number;
  comment?: string;
  timestamp: number;
}

export interface HabitChecklist {
  date: string;
  hydration: boolean;
  mealQuality: boolean;
  movement: boolean;
  focusBlock: boolean;
}

export interface ReminderItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface UserData {
  name: string;
  hasCompletedOnboarding: boolean;
}

export interface DailyStats {
  date: string;
  morning?: number;
  afternoon?: number;
  night?: number;
  average: number;
}
