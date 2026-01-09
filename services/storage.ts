import AsyncStorage from "@react-native-async-storage/async-storage";
import type {
  EnergyEntry,
  HabitChecklist,
  ReminderItem,
  ThemeMode,
  UserData,
  UserSettings,
} from "@/types";

const KEYS = {
  USER_DATA: "@dispo_user_data",
  ENERGY_ENTRIES: "@dispo_energy_entries",
  DAILY_HABITS: "@dispo_daily_habits",
  REMINDERS: "@dispo_reminders",
  THEME_MODE: "@dispo_theme_mode",
  USER_SETTINGS: "@dispo_user_settings",
};

const DEFAULT_SETTINGS: UserSettings = {
  energyGoal: 7,
  notificationsEnabled: true,
  morningTime: "08:00",
  afternoonTime: "14:00",
  nightTime: "20:00",
};

export const StorageService = {
  async saveValue(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      throw error;
    }
  },

  async getValue(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      return null;
    }
  },

  async saveUserData(userData: UserData): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_DATA, JSON.stringify(userData));
    } catch (error) {
      throw error;
    }
  },

  async getUserData(): Promise<UserData | null> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  },

  async saveUserSettings(settings: UserSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      throw error;
    }
  },

  async getUserSettings(): Promise<UserSettings> {
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_SETTINGS);
      return data ? JSON.parse(data) : DEFAULT_SETTINGS;
    } catch (error) {
      return DEFAULT_SETTINGS;
    }
  },

  async saveEnergyEntry(entry: EnergyEntry): Promise<void> {
    try {
      const entries = await this.getEnergyEntries();
      entries.push(entry);
      await AsyncStorage.setItem(KEYS.ENERGY_ENTRIES, JSON.stringify(entries));
    } catch (error) {
      throw error;
    }
  },

  async getEnergyEntries(): Promise<EnergyEntry[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.ENERGY_ENTRIES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  },

  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        KEYS.USER_DATA,
        KEYS.ENERGY_ENTRIES,
        KEYS.DAILY_HABITS,
        KEYS.REMINDERS,
        KEYS.THEME_MODE,
        KEYS.USER_SETTINGS,
      ]);
    } catch (error) {
      throw error;
    }
  },

  async getHabitChecklist(date: string): Promise<HabitChecklist> {
    try {
      const data = await AsyncStorage.getItem(KEYS.DAILY_HABITS);
      const parsed: Record<string, HabitChecklist> = data
        ? JSON.parse(data)
        : {};

      if (parsed[date]) {
        return parsed[date];
      }

      return {
        date,
        hydration: false,
        mealQuality: false,
        movement: false,
        focusBlock: false,
      };
    } catch (error) {
      return {
        date,
        hydration: false,
        mealQuality: false,
        movement: false,
        focusBlock: false,
      };
    }
  },

  async saveHabitChecklist(checklist: HabitChecklist): Promise<void> {
    try {
      const data = await AsyncStorage.getItem(KEYS.DAILY_HABITS);
      const parsed: Record<string, HabitChecklist> = data
        ? JSON.parse(data)
        : {};

      parsed[checklist.date] = checklist;
      await AsyncStorage.setItem(KEYS.DAILY_HABITS, JSON.stringify(parsed));
    } catch (error) {
      throw error;
    }
  },

  async getReminders(): Promise<ReminderItem[]> {
    try {
      const data = await AsyncStorage.getItem(KEYS.REMINDERS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  },

  async saveReminders(reminders: ReminderItem[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders));
    } catch (error) {
      throw error;
    }
  },

  async saveThemeMode(mode: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.THEME_MODE, mode);
    } catch (error) {
      throw error;
    }
  },

  async getThemeMode(): Promise<ThemeMode | null> {
    try {
      const mode = await AsyncStorage.getItem(KEYS.THEME_MODE);
      return (mode as ThemeMode | null) ?? null;
    } catch (error) {
      return null;
    }
  },
};
