import { StorageService } from "./storage";
import type { EnergyEntry, Achievement } from "@/types";
import { getLocalDateKey } from "@/utils/dateUtils";

const ACHIEVEMENTS_STORAGE_KEY = "dispo_achievements";

export const AchievementDefinitions: Record<
  string,
  Omit<Achievement, "unlockedAt" | "progress">
> = {
  perfect_week: {
    id: "perfect_week",
    name: "Semana Perfeita",
    description: "Registre 3+ vezes por dia durante 7 dias seguidos",
    icon: "star",
  },
  best_day: {
    id: "best_day",
    name: "Dia de Ouro",
    description: "Tenha uma pontuação de 9+ em um dia",
    icon: "sunny",
  },
  consistency_30: {
    id: "consistency_30",
    name: "Consistência",
    description: "Registre em todos os 3 períodos por 30 dias",
    icon: "checkmark-circle",
  },
  streak_30: {
    id: "streak_30",
    name: "Ofensiva Inicial",
    description: "Mantenha uma ofensiva de 30 dias",
    icon: "flame",
  },
  streak_100: {
    id: "streak_100",
    name: "Lenda em Ascensão",
    description: "Mantenha uma ofensiva de 100 dias",
    icon: "flame",
  },
  first_record: {
    id: "first_record",
    name: "Primeiro Passo",
    description: "Registre sua primeira disposição",
    icon: "play",
  },
};

export const AchievementService = {
  async getAchievements(): Promise<Achievement[]> {
    const stored = await StorageService.getValue(ACHIEVEMENTS_STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  },

  async unlockAchievement(id: string): Promise<void> {
    const achievements = await this.getAchievements();
    const exists = achievements.find((a) => a.id === id);

    if (!exists && AchievementDefinitions[id]) {
      const newAchievement: Achievement = {
        ...AchievementDefinitions[id],
        unlockedAt: Date.now(),
      };
      achievements.push(newAchievement);
      await StorageService.saveValue(
        ACHIEVEMENTS_STORAGE_KEY,
        JSON.stringify(achievements)
      );
    }
  },

  checkAchievements(entries: EnergyEntry[], streak: number): string[] {
    const newAchievements: string[] = [];

    if (entries.length === 1) {
      newAchievements.push("first_record");
    }

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return getLocalDateKey(d);
    });

    const perfectWeek = last7Days.every((date) => {
      const count = entries.filter((e) => e.date === date).length;
      return count >= 3;
    });

    if (perfectWeek) {
      newAchievements.push("perfect_week");
    }

    const dailyBests = Array.from(
      new Map(entries.map((e) => [e.date, e.score])).values()
    );

    if (dailyBests.some((score) => score >= 9)) {
      newAchievements.push("best_day");
    }

    if (streak >= 30) newAchievements.push("streak_30");
    if (streak >= 100) newAchievements.push("streak_100");

    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return getLocalDateKey(d);
    });

    const consistencyDays = last30Days.filter((date) => {
      const dayEntries = entries.filter((e) => e.date === date);
      return (
        dayEntries.some((e) => e.period === "morning") &&
        dayEntries.some((e) => e.period === "afternoon") &&
        dayEntries.some((e) => e.period === "night")
      );
    });

    if (consistencyDays.length >= 30) {
      newAchievements.push("consistency_30");
    }

    return newAchievements;
  },
};
