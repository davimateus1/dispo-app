import AsyncStorage from "@react-native-async-storage/async-storage";
import type { EnergyEntry, UserData } from "@/types";

const KEYS = {
  USER_DATA: "@dispo_user_data",
  ENERGY_ENTRIES: "@dispo_energy_entries",
};

export const StorageService = {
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

  // Energy Entries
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
      await AsyncStorage.multiRemove([KEYS.USER_DATA, KEYS.ENERGY_ENTRIES]);
    } catch (error) {
      throw error;
    }
  },
};
