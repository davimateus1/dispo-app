import { FirestoreService } from "./firestore";
import type { EnergyEntry, Achievement } from "@/types";
import { getLocalDateKey } from "@/utils/dateUtils";

export const AchievementDefinitions: Record<
  string,
  Omit<Achievement, "unlockedAt" | "progress">
> = {
  first_record: {
    id: "first_record",
    name: "Primeiro Passo",
    description: "Registre sua primeira disposição",
    icon: "play",
  },
  best_day: {
    id: "best_day",
    name: "Dia de Ouro",
    description: "Tenha uma pontuação de 9+ em um dia",
    icon: "sunny",
  },
  perfect_week: {
    id: "perfect_week",
    name: "Semana Perfeita",
    description: "Registre 3+ vezes por dia durante 7 dias seguidos",
    icon: "star",
  },
  streak_7: {
    id: "streak_7",
    name: "Primeira Semana",
    description: "Mantenha uma ofensiva de 7 dias",
    icon: "flame",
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
  streak_365: {
    id: "streak_365",
    name: "Ano Completo",
    description: "Mantenha uma ofensiva de 365 dias",
    icon: "trophy",
  },
  consistency_7: {
    id: "consistency_7",
    name: "Dedicação Inicial",
    description: "Registre em todos os 3 períodos por 7 dias",
    icon: "checkmark-circle",
  },
  consistency_30: {
    id: "consistency_30",
    name: "Consistência",
    description: "Registre em todos os 3 períodos por 30 dias",
    icon: "checkmark-circle",
  },
  high_energy_week: {
    id: "high_energy_week",
    name: "Semana Energizada",
    description: "Mantenha média 8+ por 7 dias seguidos",
    icon: "thunderstorm",
  },
  early_bird: {
    id: "early_bird",
    name: "Madrugador",
    description: "Registre antes das 7h por 7 dias seguidos",
    icon: "sunrise",
  },
  night_owl: {
    id: "night_owl",
    name: "Coruja Noturna",
    description: "Registre depois das 22h por 7 dias seguidos",
    icon: "moon",
  },
  perfect_score: {
    id: "perfect_score",
    name: "Pontuação Perfeita",
    description: "Tenha uma pontuação de 10 em um dia",
    icon: "star",
  },
  habit_master: {
    id: "habit_master",
    name: "Mestre dos Hábitos",
    description: "Complete todos os hábitos por 30 dias seguidos",
    icon: "trophy",
  },
  comeback: {
    id: "comeback",
    name: "Retorno Triunfal",
    description: "Volte a registrar após 7+ dias de ausência",
    icon: "rocket",
  },
};

export const AchievementService = {
  async getAchievements(): Promise<Achievement[]> {
    try {
      const achievements = await FirestoreService.getAchievements();
      return achievements;
    } catch (error) {
      console.error("Erro ao buscar conquistas:", error);
      return [];
    }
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
      await FirestoreService.saveAchievements(achievements);
    }
  },

  checkAchievements(entries: EnergyEntry[], streak: number): string[] {
    const shouldHave: string[] = [];

    if (entries.length >= 1) {
      shouldHave.push("first_record");
    }

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return getLocalDateKey(d);
    });

    const perfectWeek = last7Days.every((date) => {
      const dayEntries = entries.filter((e) => e.date === date);
      const periods = new Set(dayEntries.map((e) => e.period));
      return (
        periods.has("morning") &&
        periods.has("afternoon") &&
        periods.has("night")
      );
    });

    if (perfectWeek) {
      shouldHave.push("perfect_week");
    }

    const dailyScores = new Map<string, number>();
    entries.forEach((e) => {
      const current = dailyScores.get(e.date) || 0;
      dailyScores.set(e.date, Math.max(current, e.score));
    });

    const dailyBests = Array.from(dailyScores.values());

    if (dailyBests.some((score) => score >= 9)) {
      shouldHave.push("best_day");
    }

    if (dailyBests.some((score) => score === 10)) {
      shouldHave.push("perfect_score");
    }

    const last7DaysScores = last7Days
      .map((date) => dailyScores.get(date) || 0)
      .filter((score) => score > 0);

    if (
      last7DaysScores.length === 7 &&
      last7DaysScores.reduce((a, b) => a + b, 0) / 7 >= 8
    ) {
      shouldHave.push("high_energy_week");
    }

    if (streak >= 7) shouldHave.push("streak_7");
    if (streak >= 30) shouldHave.push("streak_30");
    if (streak >= 100) shouldHave.push("streak_100");
    if (streak >= 365) shouldHave.push("streak_365");

    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return getLocalDateKey(d);
    });

    const consistencyDays7 = last7Days.filter((date) => {
      const dayEntries = entries.filter((e) => e.date === date);
      return (
        dayEntries.some((e) => e.period === "morning") &&
        dayEntries.some((e) => e.period === "afternoon") &&
        dayEntries.some((e) => e.period === "night")
      );
    });

    if (consistencyDays7.length >= 7) {
      shouldHave.push("consistency_7");
    }

    const consistencyDays30 = last30Days.filter((date) => {
      const dayEntries = entries.filter((e) => e.date === date);
      return (
        dayEntries.some((e) => e.period === "morning") &&
        dayEntries.some((e) => e.period === "afternoon") &&
        dayEntries.some((e) => e.period === "night")
      );
    });

    if (consistencyDays30.length >= 30) {
      shouldHave.push("consistency_30");
    }

    const earlyBirdDays = last7Days.filter((date) => {
      const morningEntries = entries.filter(
        (e) => e.date === date && e.period === "morning"
      );
      return morningEntries.some((e) => {
        const hour = new Date(e.timestamp).getHours();
        return hour < 7;
      });
    });

    if (earlyBirdDays.length >= 7) {
      shouldHave.push("early_bird");
    }

    const nightOwlDays = last7Days.filter((date) => {
      const nightEntries = entries.filter(
        (e) => e.date === date && e.period === "night"
      );
      return nightEntries.some((e) => {
        const hour = new Date(e.timestamp).getHours();
        return hour >= 22;
      });
    });

    if (nightOwlDays.length >= 7) {
      shouldHave.push("night_owl");
    }

    return shouldHave;
  },
};
