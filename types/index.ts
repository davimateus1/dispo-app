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
  custom?: Record<string, boolean>; // user-created habits, by CustomHabit.id
}

export interface CustomHabit {
  id: string;
  name: string;
  icon: string; // Ionicons glyph name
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

export type Focus = "sleep" | "focus" | "stress" | "fitness" | "balance";

export interface UserSettings {
  energyGoal: number;
  focus?: Focus;
  smartReminders?: boolean;
  customHabits?: CustomHabit[];
  notificationsEnabled: boolean;
  morningTime: string; 
  afternoonTime: string; 
  nightTime: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  progress?: number; 
}

export interface PersonalRecord {
  bestDay: { date: string; score: number };
  bestWeek: { startDate: string; average: number };
  bestMonth: { month: string; average: number };
}
